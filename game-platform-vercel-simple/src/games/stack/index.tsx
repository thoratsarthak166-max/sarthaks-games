import React, { useEffect, useRef, useState } from "react";
import { GameOverlay } from "@/components/GameOverlay";

export default function StackTower() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const frameRef = useRef<number | null>(null);
  
  const state = useRef({
    blocks: [{ x: 100, y: 550, w: 200, h: 50 }],
    moving: { x: 0, y: 500, w: 200, h: 50, dir: 4 }
  });

  const reset = () => {
    state.current = {
      blocks: [{ x: 100, y: 550, w: 200, h: 50 }],
      moving: { x: 0, y: 500, w: 200, h: 50, dir: 4 }
    };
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

    const drop = () => {
      if (gameOver) return;
      const last = state.current.blocks[state.current.blocks.length - 1];
      const m = state.current.moving;
      
      if (m.x < last.x + last.w && m.x + m.w > last.x) {
        state.current.blocks.push({ ...m });
        state.current.moving = { x: 0, y: m.y - 50, w: m.w, h: 50, dir: 5 };
        setScore(s => s + 1);
      } else {
        setGameOver(true);
      }
    };
    
    window.addEventListener("keydown", (e) => {
      if (e.code === "Space") drop();
    });
    canvas.addEventListener("touchstart", drop);
    canvas.addEventListener("mousedown", drop);
    
    const loop = () => {
      if (!gameOver) {
        state.current.moving.x += state.current.moving.dir;
        if (state.current.moving.x < 0 || state.current.moving.x + state.current.moving.w > 400) {
          state.current.moving.dir *= -1;
        }
      }

      ctx.fillStyle = "#111";
      ctx.fillRect(0, 0, 400, 600);
      
      // Follow camera up roughly
      const yOffset = Math.max(0, state.current.blocks.length * 50 - 300);

      ctx.fillStyle = "#10b981";
      state.current.blocks.forEach(b => ctx.fillRect(b.x, b.y + yOffset, b.w, b.h));

      ctx.fillStyle = "#34d399";
      const m = state.current.moving;
      ctx.fillRect(m.x, m.y + yOffset, m.w, m.h);

      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, [gameOver]);

  return (
    <div className="flex items-center justify-center w-full h-full relative touch-none">
      <canvas ref={canvasRef} className="max-h-full rounded-xl shadow-xl object-contain border border-border" />
      <GameOverlay score={score} gameOver={gameOver} onRestart={reset} controlsHelp="Tap to drop" />
    </div>
  );
}
