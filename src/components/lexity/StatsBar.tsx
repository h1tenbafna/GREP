"use client";

import { Progress } from "@/components/ui/progress";
import { Button } from "../ui/button";
import { X } from "lucide-react";

type StatsBarProps = {
  correct: number;
  incorrect: number;
  seen: number;
  total: number;
  onEnd: () => void;
};

export function StatsBar({ correct, incorrect, seen, total, onEnd }: StatsBarProps) {
  const progressValue = total > 0 ? (seen / total) * 100 : 0;
  return (
    <div className="space-y-3">
        <div className="flex justify-between items-center gap-4">
            <div className="flex gap-4 font-semibold">
                <div className="text-green-500">Correct: {correct}</div>
                <div className="text-red-500">Incorrect: {incorrect}</div>
            </div>
            <Button variant="ghost" size="sm" onClick={onEnd}>
                <X className="h-4 w-4 mr-2" />
                End Session
            </Button>
        </div>
      <Progress value={progressValue} aria-label={`${seen} of ${total} words seen`} />
      <div className="text-sm text-muted-foreground text-right">
        Word {seen} of {total}
      </div>
    </div>
  );
}
