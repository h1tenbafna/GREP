"use server";

import {
  checkDefinitionSimilarity,
  type CheckDefinitionSimilarityOutput,
} from "@/ai/flows/check-definition-similarity";
import { getSynonym } from "@/ai/flows/get-synonym";
import { getSynonyms } from "@/ai/flows/get-synonyms";
import type { SynonymQuestion, Word } from "@/lib/types";

export async function checkAnswer(
  word: Word,
  userDefinition: string
): Promise<CheckDefinitionSimilarityOutput | null> {
  if (!userDefinition.trim()) {
    return {
      isSimilar: false,
      similarityScore: 0,
      reason: "Please provide a definition.",
    };
  }

  try {
    const result = await checkDefinitionSimilarity({
      word: word.word,
      userDefinition: userDefinition,
      correctDefinition: word.definition,
    });
    return result;
  } catch (error) {
    console.error("Error checking similarity:", error);
    return {
      isSimilar: false,
      similarityScore: 0,
      reason: "Sorry, an error occurred while checking your answer. Please try again.",
    };
  }
}


export async function generateSynonymQuestion(word: Word): Promise<SynonymQuestion | null> {
    try {
        const result = await getSynonym({ word: word.word });
        if (result.synonym.toLowerCase() === word.word.toLowerCase()) {
            return null; // Don't use the word itself as a synonym
        }
        return { word: word.word, synonym: result.synonym };
    } catch (error) {
        console.error("Error generating synonym:", error);
        return null;
    }
}

export async function getSynonymsForWord(word: string): Promise<string[]> {
    try {
        const result = await getSynonyms({ word });
        return result.synonyms;
    } catch (error) {
        console.error("Error getting synonyms:", error);
        return [];
    }
}
