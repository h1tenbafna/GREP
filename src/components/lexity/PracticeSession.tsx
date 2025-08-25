"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import type { Word } from "@/lib/types";
import { Loader2 } from "lucide-react";

type PracticeSessionProps = {
  word: Word;
  onSubmit: (definition: string) => void;
  onSkip: () => void;
  isLoading?: boolean;
};

export function PracticeSession({ word, onSubmit, onSkip, isLoading = false }: PracticeSessionProps) {
  const [definition, setDefinition] = React.useState("");
  const textAreaRef = React.useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!definition.trim() || isLoading) return;
    onSubmit(definition);
    setDefinition("");
  };

  const handleSkipClick = () => {
    if (isLoading) return;
    onSkip();
    setDefinition("");
  }

  React.useEffect(() => {
    textAreaRef.current?.focus();
  }, [word]);

  return (
    <div className="animate-in fade-in-50">
      <Card className="text-center shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-5xl tracking-tight" data-ai-hint="word meaning">
            {word.word}
          </CardTitle>
          <CardDescription className="text-lg">
            Type your definition below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Textarea
              ref={textAreaRef}
              value={definition}
              onChange={(e) => setDefinition(e.target.value)}
              placeholder="e.g., bitterness and ill will"
              className="text-lg min-h-[120px] resize-none"
              disabled={isLoading}
            />
            <div className="flex flex-col sm:flex-row gap-2">
                <Button onClick={handleSkipClick} variant="outline" type="button" className="w-full py-3" disabled={isLoading}>
                    I don't know
                </Button>
                <Button type="submit" className="w-full py-3" disabled={isLoading || !definition.trim()}>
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
