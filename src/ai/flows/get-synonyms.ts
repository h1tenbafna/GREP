'use server';

/**
 * @fileOverview A flow that gets synonyms for a word.
 * - getSynonyms - A function that returns a list of synonyms for a given word.
 * - GetSynonymsInput - The input type for the getSynonyms function.
 * - GetSynonymsOutput - The return type for the getSynonyms function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetSynonymsInputSchema = z.object({
  word: z.string().describe('The word to get synonyms for.'),
});
export type GetSynonymsInput = z.infer<typeof GetSynonymsInputSchema>;

const GetSynonymsOutputSchema = z.object({
  synonyms: z.array(z.string()).describe('A list of synonyms for the given word.'),
});
export type GetSynonymsOutput = z.infer<typeof GetSynonymsOutputSchema>;

export async function getSynonyms(
  input: GetSynonymsInput
): Promise<GetSynonymsOutput> {
  return getSynonymsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getSynonymsPrompt',
  input: {schema: GetSynonymsInputSchema},
  output: {schema: GetSynonymsOutputSchema},
  prompt: `You are an expert lexicographer. Your task is to provide a list of common synonyms for the given word.

Word: {{{word}}}

Return the result in JSON format.
`,
    config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_NONE',
      },
    ],
  },
});


const getSynonymsFlow = ai.defineFlow(
  {
    name: 'getSynonymsFlow',
    inputSchema: GetSynonymsInputSchema,
    outputSchema: GetSynonymsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
