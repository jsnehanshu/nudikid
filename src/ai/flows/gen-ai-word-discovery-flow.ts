'use server';
/**
 * @fileOverview A Genkit flow for generating new basic Kannada words, their meanings, example sentences, and audio pronunciations.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { Writer } from 'wav';

const GenAIWordDiscoveryInputSchema = z.object({
  learnedCharacters: z.array(z.string()).describe('A list of Kannada characters the child has learned.'),
  learnedSyllables: z.array(z.string()).describe('A list of Kannada syllables the child has learned.'),
  numWords: z.number().int().min(1).default(3).describe('The number of Kannada words to suggest.'),
});
export type GenAIWordDiscoveryInput = z.infer<typeof GenAIWordDiscoveryInputSchema>;

const WordSuggestionSchema = z.object({
  word: z.string().describe('The suggested basic Kannada word.'),
  meaning: z.string().describe('The English meaning of the Kannada word.'),
  exampleSentenceKannada: z.string().describe('A simple example sentence in Kannada using the suggested word.'),
  exampleSentenceEnglish: z.string().describe('The English translation of the example sentence.'),
  audioPronunciationBase64: z.string().describe('Base64 encoded WAV audio of the word pronunciation.').optional(),
});

const GenAIWordDiscoveryOutputSchema = z.array(WordSuggestionSchema);
export type GenAIWordDiscoveryOutput = z.infer<typeof GenAIWordDiscoveryOutputSchema>;

export async function genAIWordDiscovery(input: GenAIWordDiscoveryInput): Promise<GenAIWordDiscoveryOutput> {
  return genAIWordDiscoveryFlow(input);
}

const wordSuggestionPrompt = ai.definePrompt({
  name: 'wordSuggestionPrompt',
  input: { schema: GenAIWordDiscoveryInputSchema },
  output: { schema: z.array(WordSuggestionSchema.omit({ audioPronunciationBase64: true })) },
  prompt: `You are an AI assistant helping children learn Kannada.
Suggest {{numWords}} basic Kannada words. These words should primarily use the following learned characters and syllables:
Learned Characters: {{{learnedCharacters}}}
Learned Syllables: {{{learnedSyllables}}}

For each word, provide:
1. The Kannada word itself.
2. Its English meaning.
3. A very simple example sentence in Kannada using the word.
4. The English translation of the example sentence.

The output must be a JSON array of objects.`,
});

const genAIWordDiscoveryFlow = ai.defineFlow(
  {
    name: 'genAIWordDiscoveryFlow',
    inputSchema: GenAIWordDiscoveryInputSchema,
    outputSchema: GenAIWordDiscoveryOutputSchema,
  },
  async (input) => {
    const { output: wordSuggestionsText } = await wordSuggestionPrompt(input);

    if (!wordSuggestionsText) {
      throw new Error('Failed to generate word suggestions.');
    }

    const completeWordSuggestions: GenAIWordDiscoveryOutput = [];

    for (const suggestion of wordSuggestionsText) {
      try {
        const { media } = await ai.generate({
          model: googleAI.model('gemini-2.5-flash-preview-tts'),
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Algenib' },
              },
            },
          },
          prompt: suggestion.word,
        });

        if (!media) {
          completeWordSuggestions.push({ ...suggestion });
          continue;
        }

        const audioBuffer = Buffer.from(
          media.url.substring(media.url.indexOf(',') + 1),
          'base64'
        );

        const audioPronunciationBase64 = 'data:audio/wav;base64,' + (await toWav(audioBuffer));

        completeWordSuggestions.push({
          ...suggestion,
          audioPronunciationBase64,
        });
      } catch (e) {
        console.error(`Audio generation failed for ${suggestion.word}:`, e);
        completeWordSuggestions.push({ ...suggestion });
      }
    }

    return completeWordSuggestions;
  }
);

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs: Buffer[] = [];
    writer.on('error', reject);
    writer.on('data', (d: Buffer) => {
      bufs.push(d);
    });
    writer.on('end', () => {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}
