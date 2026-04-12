
'use server';
/**
 * @fileOverview A Genkit flow for generating high-quality Kannada speech from text.
 * Note: Uses googleAI.model('gemini-2.5-flash-preview-tts') for sound generation.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

export async function genAITTS(text: string): Promise<string> {
  return genAITTSFlow(text);
}

const genAITTSFlow = ai.defineFlow(
  {
    name: 'genAITTSFlow',
    inputSchema: z.string(),
    outputSchema: z.string(),
  },
  async (text) => {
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
        prompt: `Read the following text and output ONLY audio: ${text}`,
      });

      if (!media || !media.url) {
        throw new Error('No audio media returned from AI');
      }

      // Return the base64 media directly
      return media.url;
    } catch (error) {
      console.error('GenAI TTS Flow error:', error);
      throw error;
    }
  }
);
