import React, { useEffect, useRef, useState } from "react";
import { GameOverlay } from "@/components/GameOverlay";

export default function SpaceShooter() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const frameRef = useRef<number | null>(null);
  
  const state = useRef({
    playerX: 200,
    bullets: [] as {x: number, y: number}[],
    enemies: [] as {x: number, y: number}[],
    frames: 0
  });

  const reset = () => {
    state.current = { playerX: 200, bullets: [], enemies: [], frames: 0 };
    setScore(0);
    setGameOver(false);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    canvas.width = 400;
    canvas.height = 600;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") state.current.playerX -= 20;
      if (e.key === "ArrowRight") state.current.playerX += 20;
      if (e.code === "Space") state.current.bullets.push({x: state.current.playerX + 15, y: 550});
    };
    window.addEventListener("keydown", handleKeyDown);
    
    const loop = () => {
      if (!gameOver) {
        state.current.frames++;
        if (state.current.frames % 60 === 0) {
          state.current.enemies.push({ x: Math.random() * 360, y: 0 });
        }

        state.current.bullets.forEach(b => b.y -= 10);
        state.current.enemies.forEach(e => e.y += 3);

        state.current.bullets.forEach(b => {
          state.current.enemies.forEach(e => {
            if (Math.abs(b.x - e.x - 20) < 20 && Math.abs(b.y - e.y - 20) < 20) {
              e.y = 1000;
              b.y = -100;
              setScore(s => s + 10);
            }
          });
        });

        state.current.enemies.forEach(e => {
          if (Math.abs(e.x - state.current.playerX) < 30 && Math.abs(e.y - 560) < 30) {
            setGameOver(true);
          }
        });
      }

      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, 400, 600);
      
      ctx.fillStyle = "#fbbf24";
      state.current.bullets.forEach(b => ctx.fillRect(b.x, b.y, 4, 10));

      ctx.fillStyle = "#ef4444";
      state.current.enemies.forEach(e => ctx.fillRect(e.x, e.y, 30, 30));

      ctx.fillStyle = "#3b82f6";
      ctx.fillRect(state.current.playerX, 560, 30, 30);

      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [gameOver]);

  return (
    <div className="flex items-center justify-center w-full h-full relative touch-none">
      <canvas ref={canvasRef} className="max-h-full rounded-xl shadow-xl object-contain border border-border" />
      <GameOverlay score={score} gameOver={gameOver} onRestart={reset} controlsHelp="Arrows move, Space shoot" />
    </div>
  );
}
