import React, { useEffect, useRef, useState } from "react";
import { GameOverlay } from "@/components/GameOverlay";

export default function CarRunner() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const frameRef = useRef<number | null>(null);
  
  const state = useRef({
    carX: 150,
    enemies: [] as {x: number, y: number}[],
    speed: 5,
    frames: 0
  });

  const reset = () => {
    state.current = { carX: 150, enemies: [], speed: 5, frames: 0 };
    setScore(0);
    setGameOver(false);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    canvas.width = 300;
    canvas.height = 600;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") state.current.carX -= 30;
      if (e.key === "ArrowRight") state.current.carX += 30;
      state.current.carX = Math.max(0, Math.min(260, state.current.carX));
    };
    window.addEventListener("keydown", handleKeyDown);

    const loop = () => {
      if (!gameOver) {
        state.current.frames++;
        if (state.current.frames % 60 === 0) {
          state.current.enemies.push({ x: Math.random() * 260, y: -50 });
          state.current.speed += 0.1;
        }

        state.current.enemies.forEach(e => {
          e.y += state.current.speed;
          if (Math.abs(e.x - state.current.carX) < 40 && Math.abs(e.y - 500) < 60) {
            setGameOver(true);
          }
        });
        state.current.enemies = state.current.enemies.filter(e => e.y < 650);
        setScore(s => s + 1);
      }

      ctx.fillStyle = "#333";
      ctx.fillRect(0, 0, 300, 600);
      
      ctx.fillStyle = "#ef4444"; // enemy
      state.current.enemies.forEach(e => ctx.fillRect(e.x, e.y, 40, 60));

      ctx.fillStyle = "#3b82f6"; // player
      ctx.fillRect(state.current.carX, 500, 40, 60);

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
      <GameOverlay score={Math.floor(score/10)} gameOver={gameOver} onRestart={reset} controlsHelp="Left/Right to dodge" />
    </div>
  );
}
