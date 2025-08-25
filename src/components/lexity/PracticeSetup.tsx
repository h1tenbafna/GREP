"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GREGMAT_WORD_SETS } from "@/lib/words";
import type { PracticeConfig } from "@/lib/types";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

type PracticeSetupProps = {
  onStart: (config: PracticeConfig) => void;
};

export function PracticeSetup({ onStart }: PracticeSetupProps) {
  const [selectedSet, setSelectedSet] = React.useState<string>("random");
  const [practiceMode, setPracticeMode] = React.useState<"definition" | "synonym">("definition");

  const handleStart = () => {
    onStart({
      mode: practiceMode,
      setNumber: selectedSet === "random" ? undefined : parseInt(selectedSet, 10),
    });
  };

  return (
    <Card className="max-w-xl mx-auto animate-in fade-in-50">
      <CardHeader>
        <CardTitle className="font-headline text-3xl text-accent">Welcome to GREP</CardTitle>
        <CardDescription className="text-lg">
          Master GRE vocabulary with active recall.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
            <div>
              <Label className="font-semibold text-card-foreground">
                Choose a practice mode:
              </Label>
              <RadioGroup defaultValue="definition" className="mt-2" onValueChange={(value) => setPracticeMode(value as any)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="definition" id="r1" />
                  <Label htmlFor="r1">Definition Practice</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="synonym" id="r2" />
                  <Label htmlFor="r2">Synonym Quiz</Label>
                </div>
              </RadioGroup>
            </div>
            <div>
              <Label htmlFor="set-select" className="font-semibold text-card-foreground">
                Choose a word set:
              </Label>
              <Select value={selectedSet} onValueChange={setSelectedSet}>
                <SelectTrigger id="set-select" className="w-full">
                  <SelectValue placeholder="Select a word set" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="random">Random Mix (All Sets)</SelectItem>
                  {GREGMAT_WORD_SETS.map(set => (
                    <SelectItem key={set.set} value={String(set.set)}>
                      Set {set.set} ({set.words.length} words)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
        </div>
        <Button onClick={handleStart} className="w-full text-lg py-6 bg-primary text-primary-foreground hover:bg-primary/90">
          Start Practicing
        </Button>
      </CardContent>
    </Card>
  );
}
