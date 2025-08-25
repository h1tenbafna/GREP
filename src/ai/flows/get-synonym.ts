'use server';

/**
 * @fileOverview A flow that gets a synonym for a word.
 * - getSynonym - A function that returns a synonym for a given word.
 * - GetSynonymInput - The input type for the getSynonym function.
 * - GetSynonymOutput - The return type for the getSynonym function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetSynonymInputSchema = z.object({
  word: z.string().describe('The word to get a synonym for.'),
});
export type GetSynonymInput = z.infer<typeof GetSynonymInputSchema>;

const GetSynonymOutputSchema = z.object({
  synonym: z.string().describe('A synonym for the given word.'),
});
export type GetSynonymOutput = z.infer<typeof GetSynonymOutputSchema>;

export async function getSynonym(
  input: GetSynonymInput
): Promise<GetSynonymOutput> {
  return getSynonymFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getSynonymPrompt',
  input: {schema: GetSynonymInputSchema},
  output: {schema: GetSynonymOutputSchema},
  prompt: `You are an expert lexicographer. Your task is to provide a single, common synonym for the given word.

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


const getSynonymFlow = ai.defineFlow(
  {
    name: 'getSynonymFlow',
    inputSchema: GetSynonymInputSchema,
    outputSchema: GetSynonymOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
