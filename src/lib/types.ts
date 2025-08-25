import type { CheckDefinitionSimilarityOutput } from "@/ai/flows/check-definition-similarity";

export type Word = {
  word: string;
  definition: string;
};

export type WordSet = {
  set: number;
  words: Word[];
};

export type PracticeMode = 'set' | 'random';

export type PracticeConfig = {
  mode: PracticeMode;
  setNumber?: number;
};

export type PracticeStats = {
  correct: number;
  incorrect: number;
  seen: Set<string>;
  mastered: Set<string>;
};

export type GameState = 'setup' | 'practicing' | 'loading' | 'feedback' | 'finished';

export type Feedback = {
  word: Word;
  userDefinition: string;
  result: CheckDefinitionSimilarityOutput;
};
