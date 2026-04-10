'use server';
/**
 * @fileOverview A Genkit flow for providing suggestions for valid next characters in Kannada syllable construction
 * and validating user-created syllables.
 *
 * - genAISyllableSuggestions - A function that handles the syllable suggestion and validation process.
 * - GenAISyllableSuggestionsInput - The input type for the genAISyllableSuggestions function.
 * - GenAISyllableSuggestionsOutput - The return type for the genAISyllableSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenAISyllableSuggestionsInputSchema = z.object({
  currentCharacters: z
    .string()
    .describe(
      'The current sequence of Kannada characters entered by the user.'
    ),
});
export type GenAISyllableSuggestionsInput = z.infer<
  typeof GenAISyllableSuggestionsInputSchema
>;

const GenAISyllableSuggestionsOutputSchema = z.object({
  isValidSyllable: z
    .boolean()
    .describe(
      'True if the current characters form a valid Kannada syllable; otherwise, false.'
    ),
  suggestedNextCharacters: z
    .array(z.string())
    .describe(
      'An array of valid single Kannada characters that could follow the current characters to form a new syllable or complete the current one. Empty if no suggestions are possible or the syllable is complete.'
    ),
  explanation: z
    .string()
    .describe(
      'A brief explanation for the syllable validation and/or character suggestions, tailored for children.'
    ),
});
export type GenAISyllableSuggestionsOutput = z.infer<
  typeof GenAISyllableSuggestionsOutputSchema
>;

export async function genAISyllableSuggestions(
  input: GenAISyllableSuggestionsInput
): Promise<GenAISyllableSuggestionsOutput> {
  return genAISyllableSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'syllableSuggestionsPrompt',
  input: {schema: GenAISyllableSuggestionsInputSchema},
  output: {schema: GenAISyllableSuggestionsOutputSchema},
  prompt: `You are an expert in Kannada grammar and phonetics, specifically helping children learn how to form syllables.

The user will provide a sequence of Kannada characters. Your task is to:
1. Determine if the provided sequence of characters forms a valid Kannada syllable. Set 'isValidSyllable' to true or false.
2. Suggest up to 5 individual Kannada characters that could logically come next to form a valid syllable, or complete the current one. If the syllable is complete or no valid next characters exist, return an empty array for 'suggestedNextCharacters'.
3. Provide a simple, encouraging explanation for your decision, suitable for a child.

Here are the characters entered so far: "{{{currentCharacters}}}"`,
});

const genAISyllableSuggestionsFlow = ai.defineFlow(
  {
    name: 'genAISyllableSuggestionsFlow',
    inputSchema: GenAISyllableSuggestionsInputSchema,
    outputSchema: GenAISyllableSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
