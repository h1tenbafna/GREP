"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { SynonymQuestion } from "@/lib/types";
import { Loader2 } from "lucide-react";

type SynonymPracticeSessionProps = {
  question: SynonymQuestion;
  onSubmit: (answer: string) => void;
  onSkip: () => void;
  isLoading?: boolean;
};

export function SynonymPracticeSession({ question, onSubmit, onSkip, isLoading = false }: SynonymPracticeSessionProps) {
  const [answer, setAnswer] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim()) return;
    onSubmit(answer);
    setAnswer("");
  };

  React.useEffect(() => {
    inputRef.current?.focus();
  }, [question]);

  return (
    <div className="animate-in fade-in-50">
      <Card className="text-center shadow-lg">
        <CardHeader>
          <CardDescription className="text-lg">
            What word is a synonym for:
          </CardDescription>
          <CardTitle className="font-headline text-5xl tracking-tight" data-ai-hint="synonym word">
            {question.synonym}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              ref={inputRef}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Type the word here"
              className="text-lg text-center"
              disabled={isLoading}
            />
            <div className="flex flex-col sm:flex-row gap-2">
                <Button onClick={onSkip} variant="outline" type="button" className="w-full py-3" disabled={isLoading}>
                    I don't know
                </Button>
                <Button type="submit" className="w-full py-3" disabled={isLoading || !answer.trim()}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Checking...
                    </>
                  ) : (
                    "Check Answer"
                  )}
                </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
