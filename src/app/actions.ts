"use server";

import {
  checkDefinitionSimilarity,
  type CheckDefinitionSimilarityOutput,
} from "@/ai/flows/check-definition-similarity";
import type { Word } from "@/lib/types";
import { toast } from "@/hooks/use-toast";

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
    // This is where you might show a toast to the user
    // Note: Toasts need to be called from client components. This is just an example.
    // In a real app, you'd handle this return value on the client.
    return {
      isSimilar: false,
      similarityScore: 0,
      reason: "Sorry, an error occurred while checking your answer. Please try again.",
    };
  }
}
