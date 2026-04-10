'use server';
/**
 * @fileOverview A Genkit flow for generating high-quality Kannada speech from text.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import wav from 'wav';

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
        prompt: text,
      });

      if (!media || !media.url) {
        throw new Error('No audio media returned from AI');
      }

      const audioBuffer = Buffer.from(
        media.url.substring(media.url.indexOf(',') + 1),
        'base64'
      );

      const wavData = await toWav(audioBuffer);
      return 'data:audio/wav;base64,' + wavData;
    } catch (error) {
      console.error('GenAI TTS Flow error:', error);
      throw error;
    }
  }
);

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs: Buffer[] = [];
    writer.on('error', (err) => {
      console.error('Wav writer error:', err);
      reject(err);
    });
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