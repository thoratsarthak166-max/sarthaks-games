import React, { useEffect, useRef, useState } from "react";
import { GameOverlay } from "@/components/GameOverlay";

export default function CrossyRoad() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const frameRef = useRef<number | null>(null);
  
  const state = useRef({
    pX: 200, pY: 550,
    cars: [{x: 0, y: 500, s: 3}, {x: 400, y: 400, s: -4}]
  });

  const reset = () => {
    state.current = { pX: 200, pY: 550, cars: [{x: 0, y: 500, s: 3}, {x: 400, y: 400, s: -4}] };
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
      if (e.key === "ArrowUp") { state.current.pY -= 50; setScore(s=>s+1); }
      if (e.key === "ArrowLeft") state.current.pX -= 50;
      if (e.key === "ArrowRight") state.current.pX += 50;
    };
    window.addEventListener("keydown", handleKeyDown);
    
    const loop = () => {
      if (!gameOver) {
        state.current.cars.forEach(c => {
          c.x += c.s;
          if (c.x > 450) c.x = -50;
          if (c.x < -50) c.x = 450;
          
          if (Math.abs(c.x - state.current.pX) < 40 && Math.abs(c.y - state.current.pY) < 40) {
            setGameOver(true);
          }
        });
      }

      ctx.fillStyle = "#4ade80"; // grass base
      ctx.fillRect(0, 0, 400, 600);
      
      ctx.fillStyle = "#333";
      ctx.fillRect(0, 480, 400, 100);
      ctx.fillRect(0, 380, 400, 100);

      ctx.fillStyle = "#ef4444";
      state.current.cars.forEach(c => ctx.fillRect(c.x, c.y, 50, 40));

      ctx.fillStyle = "#fff";
      ctx.fillRect(state.current.pX, state.current.pY, 40, 40);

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
      <GameOverlay score={score} gameOver={gameOver} onRestart={reset} controlsHelp="Arrows to hop" />
    </div>
  );
}
