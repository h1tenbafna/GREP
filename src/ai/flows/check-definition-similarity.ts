'use server';

/**
 * @fileOverview A flow that checks the semantic similarity between a user-typed definition and the correct definition of a word.
 *
 * - checkDefinitionSimilarity - A function that checks the similarity between a user-provided definition and the actual definition.
 * - CheckDefinitionSimilarityInput - The input type for the checkDefinitionSimilarity function.
 * - CheckDefinitionSimilarityOutput - The return type for the checkDefinitionSimilarity function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CheckDefinitionSimilarityInputSchema = z.object({
  word: z.string().describe('The word for which the definition is being checked.'),
  userDefinition: z.string().describe('The definition provided by the user.'),
  correctDefinition: z.string().describe('The correct definition of the word.'),
});
export type CheckDefinitionSimilarityInput = z.infer<
  typeof CheckDefinitionSimilarityInputSchema
>;

const CheckDefinitionSimilarityOutputSchema = z.object({
  isSimilar: z.boolean().describe('Whether the user definition is semantically similar to the correct definition.'),
  similarityScore: z.number().describe('A score indicating the degree of similarity between the two definitions.'),
  reason: z.string().describe('Reasoning for the similarity decision.'),
});
export type CheckDefinitionSimilarityOutput = z.infer<
  typeof CheckDefinitionSimilarityOutputSchema
>;

export async function checkDefinitionSimilarity(
  input: CheckDefinitionSimilarityInput
): Promise<CheckDefinitionSimilarityOutput> {
  return checkDefinitionSimilarityFlow(input);
}

const prompt = ai.definePrompt({
  name: 'checkDefinitionSimilarityPrompt',
  input: {schema: CheckDefinitionSimilarityInputSchema},
  output: {schema: CheckDefinitionSimilarityOutputSchema},
  prompt: `You are an expert vocabulary tutor. Your task is to determine if a user's definition of a word is semantically similar to the correct definition. Consider synonyms and paraphrasing.

Word: {{{word}}}
User's Definition: {{{userDefinition}}}
Correct Definition: {{{correctDefinition}}}

Determine if the user's definition captures the essence of the correct definition. Provide a similarity score between 0 and 1 (0 being not similar at all, and 1 being perfectly similar). Provide reasoning for your decision.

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

const checkDefinitionSimilarityFlow = ai.defineFlow(
  {
    name: 'checkDefinitionSimilarityFlow',
    inputSchema: CheckDefinitionSimilarityInputSchema,
    outputSchema: CheckDefinitionSimilarityOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
