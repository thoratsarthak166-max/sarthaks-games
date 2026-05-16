import React, { useEffect, useRef, useState } from "react";
import { GameOverlay } from "@/components/GameOverlay";

export default function Pong() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const frameRef = useRef<number | null>(null);
  
  const state = useRef({
    playerY: 250,
    aiY: 250,
    ball: { x: 300, y: 300, vx: -5, vy: 5 },
    pScore: 0,
    aiScore: 0
  });

  const reset = () => {
    state.current = { playerY: 250, aiY: 250, ball: { x: 300, y: 300, vx: -5, vy: 5 }, pScore: 0, aiScore: 0 };
    setScore(0);
    setGameOver(false);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    canvas.width = 600;
    canvas.height = 600;

    const movePlayer = (y: number) => {
      state.current.playerY = Math.max(0, Math.min(500, y - 50));
    };

    const mm = (e: MouseEvent) => movePlayer(e.offsetY);
    canvas.addEventListener("mousemove", mm);
    
    const loop = () => {
      if (!gameOver) {
        let { ball, playerY, aiY } = state.current;
        ball.x += ball.vx;
        ball.y += ball.vy;

        if (ball.y < 0 || ball.y > 600) ball.vy *= -1;

        if (ball.x < 20 && ball.y > playerY && ball.y < playerY + 100) {
          ball.vx *= -1.1;
        }
        if (ball.x > 580 && ball.y > aiY && ball.y < aiY + 100) {
          ball.vx *= -1.1;
        }

        if (ball.x < 0) { state.current.aiScore++; ball.x = 300; ball.y = 300; ball.vx = 5; }
        if (ball.x > 600) { state.current.pScore++; setScore(s=>s+1); ball.x = 300; ball.y = 300; ball.vx = -5; }

        if (state.current.aiScore >= 7 || state.current.pScore >= 7) setGameOver(true);

        state.current.aiY += (ball.y - (state.current.aiY + 50)) * 0.1;
      }

      ctx.fillStyle = "#111";
      ctx.fillRect(0, 0, 600, 600);
      
      ctx.fillStyle = "#fff";
      ctx.fillRect(10, state.current.playerY, 10, 100);
      ctx.fillRect(580, state.current.aiY, 10, 100);
      
      ctx.beginPath();
      ctx.arc(state.current.ball.x, state.current.ball.y, 8, 0, Math.PI*2);
      ctx.fill();

      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      canvas.removeEventListener("mousemove", mm);
    };
  }, [gameOver]);

  return (
    <div className="flex items-center justify-center w-full h-full relative touch-none">
      <canvas ref={canvasRef} className="max-h-full rounded-xl shadow-xl object-contain border border-border" />
      <GameOverlay score={score} gameOver={gameOver} onRestart={reset} controlsHelp="Mouse to move" />
    </div>
  );
}
