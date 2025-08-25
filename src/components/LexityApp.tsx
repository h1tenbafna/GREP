"use client";

import * as React from "react";
import { GREGMAT_WORD_SETS } from "@/lib/words";
import type { GameState, PracticeConfig, Feedback, Word, PracticeStats, SynonymQuestion } from "@/lib/types";
import { PracticeSetup } from "./lexity/PracticeSetup";
import { PracticeSession } from "./lexity/PracticeSession";
import { FeedbackDisplay } from "./lexity/FeedbackDisplay";
import { useToast } from "@/hooks/use-toast";
import { checkAnswer, generateSynonymQuestion, getSynonymsForWord } from "@/app/actions";
import { shuffle } from "@/lib/utils";
import { StatsBar } from "./lexity/StatsBar";
import { SynonymPracticeSession } from "./lexity/SynonymPracticeSession";
import { Button } from "./ui/button";
import { Loader2 } from "lucide-react";

const LOCAL_STORAGE_KEY = "lexity_progress";

export default function LexityApp() {
  const [gameState, setGameState] = React.useState<GameState>("setup");
  const [isLoading, setIsLoading] = React.useState(false);
  const [practiceMode, setPracticeMode] = React.useState<"definition" | "synonym">("definition");
  const [practiceWords, setPracticeWords] = React.useState<Word[]>([]);
  const [synonymQuestions, setSynonymQuestions] = React.useState<SynonymQuestion[]>([]);
  const [reviewQueue, setReviewQueue] = React.useState<Word[]>([]);
  const [currentWord, setCurrentWord] = React.useState<Word | null>(null);
  const [nextWord, setNextWord] = React.useState<Word | null>(null);
  const [currentSynonymQuestion, setCurrentSynonymQuestion] = React.useState<SynonymQuestion | null>(null);
  const [feedback, setFeedback] = React.useState<Feedback | null>(null);
  const [stats, setStats] = React.useState<PracticeStats>({ correct: 0, incorrect: 0, seen: new Set(), mastered: new Set() });

  const { toast } = useToast();

  const getNextWordInternal = (currentPracticeWords: Word[], currentStats: PracticeStats): Word | null => {
    // Every 3rd turn, try to show a review word if available
    const turnNumber = currentStats.correct + currentStats.incorrect;
    if (reviewQueue.length > 0 && turnNumber > 0 && (turnNumber + 1) % 3 === 0) {
      const reviewWord = reviewQueue[0];
      // Make sure the review word is still in the main practice list
      if(currentPracticeWords.find(w => w.word === reviewWord.word)) {
        return reviewWord;
      }
    }
    const unseenWords = currentPracticeWords.filter(w => !currentStats.seen.has(w.word) && w.word !== currentWord?.word);
    return unseenWords[0] || null;
  };
  
  const handleStartPractice = async (config: PracticeConfig) => {
    setGameState("loading");
    setPracticeMode(config.mode);

    let words: Word[] = [];
    if (config.setNumber) {
      words = GREGMAT_WORD_SETS.find(s => s.set === config.setNumber)?.words || [];
    } else { // This will now handle the "Random Mix" case
      words = GREGMAT_WORD_SETS.flatMap(s => s.words);
    }
    
    const shuffledWords = shuffle([...words]);
    setPracticeWords(shuffledWords);
    
    if (config.mode === 'synonym') {
        const questions = (await Promise.all(shuffledWords.map(generateSynonymQuestion)))
            .filter((q): q is SynonymQuestion => q !== null);
        if (questions.length === 0) {
            setGameState('error');
            toast({ title: "Error", description: "Could not generate synonym questions for this set." });
            return;
        }
        setSynonymQuestions(questions);
        setCurrentSynonymQuestion(questions[0]);
        setStats({ correct: 0, incorrect: 0, seen: new Set([questions[0].word]), mastered: new Set() });
    } else {
        const firstWord = shuffledWords[0];
        if (!firstWord) {
             setGameState('error');
            toast({ title: "Error", description: "No words found for this set." });
            return;
        }
        const newStats = { correct: 0, incorrect: 0, seen: new Set([firstWord.word]), mastered: new Set() };
        setCurrentWord(firstWord);
        setNextWord(shuffledWords[1] || null);
        setStats(newStats);
    }
    
    setGameState("practicing");
    setReviewQueue([]);
    setFeedback(null);
  };

  const handleEndPractice = () => {
    setGameState("setup");
  }

  const handleAdvanceToNextWord = () => {
    setFeedback(null);

    if (practiceMode === 'synonym') {
        const currentIndex = synonymQuestions.findIndex(q => q.word === currentSynonymQuestion?.word);
        const nextQuestion = synonymQuestions[currentIndex + 1] || null;
        setCurrentSynonymQuestion(nextQuestion);
         if (nextQuestion) {
            setStats(s => ({...s, seen: new Set(s.seen).add(nextQuestion.word)}));
            setGameState("practicing");
        } else {
            setGameState("finished");
        }
    } else {
        setCurrentWord(nextWord);
        const newStats = nextWord ? { ...stats, seen: new Set(stats.seen).add(nextWord.word) } : stats;

        if(reviewQueue[0]?.word === nextWord?.word) {
            setReviewQueue(q => q.slice(1));
        }

        const nextNextWord = getNextWordInternal(practiceWords, newStats);
        setNextWord(nextNextWord);
        setStats(newStats);
        
        if (nextWord) {
            setGameState("practicing");
        } else {
            setGameState("finished");
        }
    }
  };

  const handleDefinitionAnswerSubmit = async (userDefinition: string) => {
    if (!currentWord) return;

    setIsLoading(true);
    const [result, synonyms] = await Promise.all([
        checkAnswer(currentWord, userDefinition),
        getSynonymsForWord(currentWord.word)
    ]);
    setIsLoading(false);

    if (result) {
      const isCorrect = result.isSimilar && result.similarityScore >= 0.75;
      
      setStats(prevStats => ({
          ...prevStats,
          correct: isCorrect ? prevStats.correct + 1 : prevStats.correct,
          incorrect: !isCorrect ? prevStats.incorrect + 1 : prevStats.incorrect,
          mastered: isCorrect ? new Set(prevStats.mastered).add(currentWord.word) : prevStats.mastered,
      }));

      if (!isCorrect) {
        setReviewQueue(q => {
            if (!q.find(w => w.word === currentWord.word)) {
                return [...q, currentWord];
            }
            return q;
        });
      } else {
        setReviewQueue(q => q.filter(w => w.word !== currentWord.word));
      }
      
      setFeedback({ word: currentWord, userDefinition, result, synonyms });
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

  const handleSynonymAnswerSubmit = async (userAnswer: string) => {
    if (!currentSynonymQuestion) return;
    setIsLoading(true);
    const isCorrect = userAnswer.trim().toLowerCase() === currentSynonymQuestion.word.toLowerCase();
    
    // We'll reuse the definition-checking flow to provide a nice feedback summary
    const wordData = practiceWords.find(w => w.word === currentSynonymQuestion.word);
    
    if (wordData) {
        const [result, synonyms] = await Promise.all([
            checkAnswer(wordData, userAnswer),
            getSynonymsForWord(wordData.word)
        ]);

        setIsLoading(false);
        if (result) {
            setStats(prevStats => ({
                ...prevStats,
                correct: isCorrect ? prevStats.correct + 1 : prevStats.correct,
                incorrect: !isCorrect ? prevStats.incorrect + 1 : prevStats.incorrect,
                mastered: isCorrect ? new Set(prevStats.mastered).add(wordData.word) : prevStats.mastered,
            }));
             setFeedback({ word: wordData, userDefinition: userAnswer, result: {...result, isSimilar: isCorrect, similarityScore: isCorrect ? 1 : 0}, synonyms });
             setGameState("feedback");
        } else {
             setGameState("practicing");
             toast({ variant: "destructive", title: "Error", description: "Could not check answer." });
        }
    } else {
        setIsLoading(false);
    }
  };

  const handleSkip = async () => {
    let wordToHandle: Word | undefined;
    
    if (practiceMode === 'definition' && currentWord) {
        wordToHandle = currentWord;
    } else if (practiceMode === 'synonym' && currentSynonymQuestion) {
        wordToHandle = practiceWords.find(w => w.word === currentSynonymQuestion.word);
    }

    if (!wordToHandle) return;

    const finalWord = wordToHandle; // To satisfy TypeScript's non-null checks inside closures
    setIsLoading(true);
    const synonyms = await getSynonymsForWord(finalWord.word);
    setIsLoading(false);


    setStats(prevStats => {
        const newMastered = new Set(prevStats.mastered);
        newMastered.delete(finalWord.word);
        return {
            ...prevStats,
            incorrect: prevStats.incorrect + 1,
            mastered: newMastered,
        };
    });

    setReviewQueue(q => {
        if (!q.find(w => w.word === finalWord.word)) {
            return [...q, finalWord];
        }
        return q;
    });

    setFeedback({
        word: finalWord,
        userDefinition: "(skipped)",
        result: {
            isSimilar: false,
            similarityScore: 0,
            reason: "You indicated you didn't know the answer for this word.",
        },
        synonyms
    });
    setGameState("feedback");
  };
  
  if (gameState === "setup") {
    return <PracticeSetup onStart={handleStartPractice} />;
  }

  if (gameState === "loading") {
      return (
        <div className="text-center p-8 bg-card rounded-lg shadow-lg">
            <h2 className="text-3xl font-bold text-accent mb-4 animate-pulse">Loading...</h2>
        </div>
      )
  }
  
  if (gameState === "error") {
      return (
        <div className="text-center p-8 bg-card rounded-lg shadow-lg">
            <h2 className="text-3xl font-bold text-destructive mb-4">An Error Occurred</h2>
            <p className="text-lg text-muted-foreground mb-6">Sorry, we couldn't start the session. Please try a different set or mode.</p>
            <Button onClick={handleEndPractice}>Back to Setup</Button>
        </div>
      )
  }

  const totalWords = practiceMode === 'definition' ? practiceWords.length : synonymQuestions.length;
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
      {gameState === "practicing" && practiceMode === 'definition' && currentWord && (
        <PracticeSession word={currentWord} onSubmit={handleDefinitionAnswerSubmit} isLoading={isLoading} onSkip={handleSkip} />
      )}
      {gameState === "practicing" && practiceMode === 'synonym' && currentSynonymQuestion && (
        <SynonymPracticeSession question={currentSynonymQuestion} onSubmit={handleSynonymAnswerSubmit} isLoading={isLoading} onSkip={handleSkip} />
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
            <Button onClick={handleEndPractice} className="mt-6 bg-primary text-primary-foreground hover:bg-primary/90 px-6 py-2 rounded-md">
                Practice Again
            </Button>
        </div>
      )}
    </div>
  );
}
