import React from "react";
import { Button } from "@/components/ui/button";

interface GameOverlayProps {
  score: number;
  gameOver: boolean;
  onRestart: () => void;
  controlsHelp?: string;
}

export function GameOverlay({ score, gameOver, onRestart, controlsHelp }: GameOverlayProps) {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col z-10">
      <div className="p-4 flex justify-between items-start">
        <div className="bg-background/80 backdrop-blur text-foreground px-4 py-2 rounded-lg border border-border font-mono font-bold shadow-lg">
          SCORE: {score}
        </div>
        {controlsHelp && (
          <div className="bg-background/50 backdrop-blur text-muted-foreground text-xs px-3 py-1 rounded-lg border border-border/50 max-w-[200px] text-right">
            {controlsHelp}
          </div>
        )}
      </div>

      {gameOver && (
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm pointer-events-auto flex items-center justify-center flex-col gap-6">
          <h2 className="text-5xl font-black text-destructive drop-shadow-[0_0_10px_rgba(255,0,0,0.8)]">
            GAME OVER
          </h2>
          <div className="text-2xl font-mono">Final Score: {score}</div>
          <Button onClick={onRestart} size="lg" className="text-lg px-8 py-6 shadow-[0_0_15px_rgba(139,92,246,0.5)]">
            PLAY AGAIN
          </Button>
        </div>
      )}
    </div>
  );
}
