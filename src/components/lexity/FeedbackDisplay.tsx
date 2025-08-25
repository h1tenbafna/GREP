"use client";

import type { Feedback } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, XCircle, BrainCircuit } from "lucide-react";
import { cn } from "@/lib/utils";

type FeedbackDisplayProps = {
  feedback: Feedback;
  onNext: () => void;
};

export function FeedbackDisplay({ feedback, onNext }: FeedbackDisplayProps) {
  const isCorrect = feedback.result.isSimilar && feedback.result.similarityScore >= 0.75;

  return (
    <Card className={cn(
      "shadow-lg animate-in fade-in-50",
      isCorrect ? "border-green-500/50" : "border-red-500/50"
    )}>
      <CardHeader className="text-center">
        <div className="flex items-center justify-center gap-3">
          {isCorrect ? (
            <CheckCircle2 className="h-10 w-10 text-green-500" />
          ) : (
            <XCircle className="h-10 w-10 text-red-500" />
          )}
          <CardTitle className="font-headline text-4xl">
            {isCorrect ? "Correct!" : "Needs Review"}
          </CardTitle>
        </div>
        <CardDescription className="text-lg pt-2">
          The word was <span className="font-bold text-accent">{feedback.word.word}</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="bg-muted/50 p-4 rounded-lg">
          <h4 className="font-semibold mb-2">Your definition:</h4>
          <p className="text-muted-foreground italic">"{feedback.userDefinition}"</p>
        </div>

        <div className="bg-muted/50 p-4 rounded-lg">
          <h4 className="font-semibold mb-2">Correct definition:</h4>
          <p className="text-card-foreground">{feedback.word.definition}</p>
        </div>

        {feedback.synonyms && feedback.synonyms.length > 0 && (
          <div className="bg-muted/50 p-4 rounded-lg">
            <h4 className="font-semibold mb-2">Synonyms:</h4>
            <p className="text-card-foreground italic">{feedback.synonyms.join(', ')}</p>
          </div>
        )}

        <div className="bg-accent/10 p-4 rounded-lg border border-accent/20">
          <div className="flex items-center gap-2 mb-2">
            <BrainCircuit className="h-5 w-5 text-accent" />
            <h4 className="font-semibold text-accent">AI Analysis</h4>
          </div>
          <p className="text-accent/90">{feedback.result.reason}</p>
          <p className="text-xs text-accent/70 mt-2">Similarity Score: {(feedback.result.similarityScore * 100).toFixed(0)}%</p>
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={onNext} className="w-full py-3" autoFocus>
          Next Word
        </Button>
      </CardFooter>
    </Card>
  );
}
