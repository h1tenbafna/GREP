"use client";

import * as React from "react";
import { GREGMAT_WORD_SETS } from "@/lib/words";
import type { GameState, PracticeConfig, Feedback, Word, PracticeStats } from "@/lib/types";
import { PracticeSetup } from "./lexity/PracticeSetup";
import { PracticeSession } from "./lexity/PracticeSession";
import { FeedbackDisplay } from "./lexity/FeedbackDisplay";
import { useToast } from "@/hooks/use-toast";
import { checkAnswer } from "@/app/actions";
import { shuffle } from "@/lib/utils";
import { StatsBar } from "./lexity/StatsBar";

const LOCAL_STORAGE_KEY = "lexity_progress";

export default function LexityApp() {
  const [gameState, setGameState] = React.useState<GameState>("setup");
  const [practiceWords, setPracticeWords] = React.useState<Word[]>([]);
  const [reviewQueue, setReviewQueue] = React.useState<Word[]>([]);
  const [currentWord, setCurrentWord] = React.useState<Word | null>(null);
  const [nextWord, setNextWord] = React.useState<Word | null>(null);
  const [feedback, setFeedback] = React.useState<Feedback | null>(null);
  const [stats, setStats] = React.useState<PracticeStats>({ correct: 0, incorrect: 0, seen: new Set(), mastered: new Set() });

  const { toast } = useToast();

  React.useEffect(() => {
    const savedProgress = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (savedProgress) {
      console.log("Found saved progress. Feature to restore not yet implemented.");
    }
  }, []);

  const saveProgress = React.useCallback((currentStats: PracticeStats) => {
    const progress = {
        stats: {
            correct: currentStats.correct,
            incorrect: currentStats.incorrect,
            seen: Array.from(currentStats.seen),
            mastered: Array.from(currentStats.mastered),
        },
    };
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(progress));
  }, []);

  const getNextWord = (currentStats: PracticeStats): Word | null => {
    const turnNumber = currentStats.correct + currentStats.incorrect + 1;
    // Every 3 turns, try to show a review word
    if (reviewQueue.length > 0 && turnNumber > 0 && turnNumber % 3 === 0) {
      return reviewQueue[0];
    }
    return practiceWords.find(w => !currentStats.seen.has(w.word)) || null;
  };
  
  const handleStartPractice = (config: PracticeConfig) => {
    let words: Word[] = [];
    if (config.mode === "set" && config.setNumber) {
      words = GREGMAT_WORD_SETS.find(s => s.set === config.setNumber)?.words || [];
    } else {
      words = GREGMAT_WORD_SETS.flatMap(s => s.words);
    }
    
    const shuffledWords = shuffle([...words]);
    const firstWord = shuffledWords[0];
    const initialStats = { correct: 0, incorrect: 0, seen: new Set([firstWord.word]), mastered: new Set() };

    setPracticeWords(shuffledWords);
    setCurrentWord(firstWord);
    setStats(initialStats);
    setNextWord(getNextWord(initialStats));
    setGameState("practicing");
    setReviewQueue([]);
    setFeedback(null);
  };

  const handleEndPractice = () => {
    setGameState("setup");
  }

  const handleAdvanceToNextWord = () => {
    if (nextWord) {
      setCurrentWord(nextWord);
      
      setStats(s => {
        const newSeen = new Set(s.seen).add(nextWord.word);
        if(reviewQueue[0]?.word === nextWord.word) {
            setReviewQueue(q => q.slice(1));
        }
        const newStats = {...s, seen: newSeen };
        setNextWord(getNextWord(newStats));
        return newStats;
      });

      setGameState("practicing");
      setFeedback(null);
    } else {
      setGameState("finished");
    }
  };

  const handleAnswerSubmit = async (userDefinition: string) => {
    if (!currentWord) return;

    setGameState("loading");
    const result = await checkAnswer(currentWord, userDefinition);

    if (result) {
      const isCorrect = result.isSimilar && result.similarityScore > 0.75;
      
      setStats(prevStats => {
        const newStats = {
          ...prevStats,
          correct: isCorrect ? prevStats.correct + 1 : prevStats.correct,
          incorrect: !isCorrect ? prevStats.incorrect + 1 : prevStats.incorrect,
          mastered: isCorrect ? prevStats.mastered.add(currentWord.word) : prevStats.mastered,
        };
        saveProgress(newStats);
        return newStats;
      });

      if (!isCorrect) {
        setReviewQueue(q => {
            // Avoid adding duplicates
            if (q.find(w => w.word === currentWord.word)) {
                return q;
            }
            return [...q, currentWord]
        });
      } else {
        // If it was a review word and now it's correct, remove it from the main review queue if it exists there
        setReviewQueue(q => q.filter(w => w.word !== currentWord.word));
      }
      
      setFeedback({ word: currentWord, userDefinition, result });
      setGameState("feedback");
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not check your answer. Please try again.",
      });
      setGameState("practicing");
    }
  };
  
  if (gameState === "setup") {
    return <PracticeSetup onStart={handleStartPractice} />;
  }

  const totalWords = practiceWords.length;
  const wordsSeen = stats.seen.size;

  return (
    <div className="space-y-8">
      <StatsBar
        correct={stats.correct}
        incorrect={stats.incorrect}
        seen={wordsSeen}
        total={totalWords}
        onEnd={handleEndPractice}
      />

      {gameState === "practicing" && currentWord && (
        <PracticeSession word={currentWord} onSubmit={handleAnswerSubmit} />
      )}
      {gameState === "loading" && currentWord && (
        <PracticeSession word={currentWord} onSubmit={handleAnswerSubmit} isLoading={true} />
      )}
      {gameState === "feedback" && feedback && (
        <FeedbackDisplay feedback={feedback} onNext={handleAdvanceToNextWord} />
      )}
       {gameState === "finished" && (
        <div className="text-center p-8 bg-card rounded-lg shadow-lg animate-in fade-in-50">
            <h2 className="text-3xl font-bold text-accent mb-4">Session Complete!</h2>
            <p className="text-lg text-muted-foreground mb-2">You've reviewed all words for this session.</p>
            <p className="text-lg font-semibold">Correct: <span className="text-green-500">{stats.correct}</span></p>
            <p className="text-lg font-semibold">Incorrect: <span className="text-red-500">{stats.incorrect}</span></p>
            <button onClick={handleEndPractice} className="mt-6 bg-primary text-primary-foreground hover:bg-primary/90 px-6 py-2 rounded-md">
                Practice Again
            </button>
        </div>
      )}
    </div>
  );
}
