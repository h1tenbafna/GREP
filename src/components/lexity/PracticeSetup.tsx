"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GREGMAT_WORD_SETS } from "@/lib/words";
import type { PracticeConfig } from "@/lib/types";

type PracticeSetupProps = {
  onStart: (config: PracticeConfig) => void;
};

export function PracticeSetup({ onStart }: PracticeSetupProps) {
  const [selectedSet, setSelectedSet] = React.useState<string>("random");

  const handleStart = () => {
    onStart({
      mode: selectedSet === "random" ? "random" : "set",
      setNumber: selectedSet === "random" ? undefined : parseInt(selectedSet, 10),
    });
  };

  return (
    <Card className="max-w-xl mx-auto animate-in fade-in-50">
      <CardHeader>
        <CardTitle className="font-headline text-3xl text-accent">Welcome to Lexity</CardTitle>
        <CardDescription className="text-lg">
          Master GRE vocabulary with active recall. Type the definition for each word to test your knowledge.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <label htmlFor="set-select" className="font-semibold text-card-foreground">
            Choose a practice mode:
          </label>
          <Select value={selectedSet} onValueChange={setSelectedSet}>
            <SelectTrigger id="set-select" className="w-full">
              <SelectValue placeholder="Select a word set" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="random">Random Mix (All Words)</SelectItem>
              {GREGMAT_WORD_SETS.map(set => (
                <SelectItem key={set.set} value={String(set.set)}>
                  Set {set.set} ({set.words.length} words)
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={handleStart} className="w-full text-lg py-6 bg-primary text-primary-foreground hover:bg-primary/90">
          Start Practicing
        </Button>
      </CardContent>
    </Card>
  );
}
