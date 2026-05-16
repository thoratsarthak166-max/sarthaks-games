import React, { useEffect, useRef, useState } from "react";
import { GameOverlay } from "@/components/GameOverlay";

export default function FlappyBird() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const frameRef = useRef<number | null>(null);
  
  const state = useRef({
    birdY: 50,
    birdV: 0,
    pipes: [] as {x: number, y: number, passed: boolean}[],
    frames: 0
  });

  const reset = () => {
    state.current = { birdY: 50, birdV: 0, pipes: [], frames: 0 };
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

    const jump = () => {
      if (!gameOver) state.current.birdV = -8;
    };
    
    window.addEventListener("keydown", (e) => {
      if (e.code === "Space") jump();
    });
    canvas.addEventListener("touchstart", jump);
    canvas.addEventListener("mousedown", jump);

    const loop = () => {
      if (!gameOver) {
        state.current.frames++;
        state.current.birdV += 0.5; // gravity
        state.current.birdY += state.current.birdV;

        if (state.current.frames % 90 === 0) {
          state.current.pipes.push({
            x: 400,
            y: Math.random() * 300 + 100, // gap Y (top of bottom pipe)
            passed: false
          });
        }

        state.current.pipes.forEach(p => {
          p.x -= 3;
          if (!p.passed && p.x < 100) { // bird X is 100
            p.passed = true;
            setScore(s => s + 1);
          }
          
          // collision
          if (p.x < 120 && p.x > 50) {
            if (state.current.birdY < p.y - 150 || state.current.birdY > p.y) {
              setGameOver(true);
            }
          }
        });
        
        state.current.pipes = state.current.pipes.filter(p => p.x > -50);
        
        if (state.current.birdY > 600 || state.current.birdY < 0) {
          setGameOver(true);
        }
      }

      ctx.fillStyle = "#87ceeb";
      ctx.fillRect(0, 0, 400, 600);

      ctx.fillStyle = "#22c55e";
      state.current.pipes.forEach(p => {
        ctx.fillRect(p.x, 0, 50, p.y - 150);
        ctx.fillRect(p.x, p.y, 50, 600 - p.y);
      });

      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(100, state.current.birdY, 15, 0, Math.PI * 2);
      ctx.fill();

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
      <GameOverlay score={score} gameOver={gameOver} onRestart={reset} controlsHelp="Space / Tap to flap" />
    </div>
  );
}
