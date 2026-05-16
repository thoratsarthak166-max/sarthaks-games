import React, { useEffect, useRef, useState } from "react";
import { GameOverlay } from "@/components/GameOverlay";

const GRID_SIZE = 20;

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const frameRef = useRef<number | null>(null);
  
  const state = useRef({
    snake: [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }],
    food: { x: 5, y: 5 },
    dir: { x: 0, y: -1 },
    nextDir: { x: 0, y: -1 },
    lastMove: 0,
    speed: 150
  });

  const resetGame = () => {
    state.current = {
      snake: [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }],
      food: { x: Math.floor(Math.random() * GRID_SIZE), y: Math.floor(Math.random() * GRID_SIZE) },
      dir: { x: 0, y: -1 },
      nextDir: { x: 0, y: -1 },
      lastMove: performance.now(),
      speed: 150
    };
    setScore(0);
    setGameOver(false);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (parent) {
        const size = Math.min(parent.clientWidth, parent.clientHeight) * 0.9;
        canvas.width = size;
        canvas.height = size;
      }
    };
    resize();
    window.addEventListener("resize", resize);

    const handleKeyDown = (e: KeyboardEvent) => {
      const { dir, nextDir } = state.current;
      if (e.key === "ArrowUp" || e.key === "w") {
        if (dir.y !== 1) state.current.nextDir = { x: 0, y: -1 };
      }
      if (e.key === "ArrowDown" || e.key === "s") {
        if (dir.y !== -1) state.current.nextDir = { x: 0, y: 1 };
      }
      if (e.key === "ArrowLeft" || e.key === "a") {
        if (dir.x !== 1) state.current.nextDir = { x: -1, y: 0 };
      }
      if (e.key === "ArrowRight" || e.key === "d") {
        if (dir.x !== -1) state.current.nextDir = { x: 1, y: 0 };
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    let touchStartX = 0;
    let touchStartY = 0;
    const handleTouchStart = (e: TouchEvent) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    };
    const handleTouchEnd = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      const { dir } = state.current;
      if (Math.abs(dx) > Math.abs(dy)) {
        if (dx > 0 && dir.x !== -1) state.current.nextDir = { x: 1, y: 0 };
        else if (dx < 0 && dir.x !== 1) state.current.nextDir = { x: -1, y: 0 };
      } else {
        if (dy > 0 && dir.y !== -1) state.current.nextDir = { x: 0, y: 1 };
        else if (dy < 0 && dir.y !== 1) state.current.nextDir = { x: 0, y: -1 };
      }
    };
    canvas.addEventListener("touchstart", handleTouchStart);
    canvas.addEventListener("touchend", handleTouchEnd);

    const loop = (time: number) => {
      if (!gameOver) {
        if (time - state.current.lastMove > state.current.speed) {
          const { snake, food, nextDir } = state.current;
          state.current.dir = nextDir;
          const head = { x: snake[0].x + nextDir.x, y: snake[0].y + nextDir.y };

          if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE || snake.some(s => s.x === head.x && s.y === head.y)) {
            setGameOver(true);
          } else {
            snake.unshift(head);
            if (head.x === food.x && head.y === food.y) {
              setScore(s => {
                const newScore = s + 10;
                if (newScore % 50 === 0) state.current.speed = Math.max(50, state.current.speed - 10);
                return newScore;
              });
              state.current.food = { x: Math.floor(Math.random() * GRID_SIZE), y: Math.floor(Math.random() * GRID_SIZE) };
            } else {
              snake.pop();
            }
          }
          state.current.lastMove = time;
        }

        // Draw
        ctx.fillStyle = "#111";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        const cellSize = canvas.width / GRID_SIZE;
        
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(state.current.food.x * cellSize + cellSize/2, state.current.food.y * cellSize + cellSize/2, cellSize/2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#22c55e";
        state.current.snake.forEach((segment, i) => {
          ctx.globalAlpha = 1 - (i / state.current.snake.length) * 0.5;
          ctx.fillRect(segment.x * cellSize + 1, segment.y * cellSize + 1, cellSize - 2, cellSize - 2);
        });
        ctx.globalAlpha = 1;
      }
      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", handleKeyDown);
      canvas.removeEventListener("touchstart", handleTouchStart);
      canvas.removeEventListener("touchend", handleTouchEnd);
    };
  }, [gameOver]);

  return (
    <div className="w-full h-full flex items-center justify-center relative touch-none">
      <canvas ref={canvasRef} className="rounded-xl shadow-2xl border border-border bg-black" />
      <GameOverlay score={score} gameOver={gameOver} onRestart={resetGame} controlsHelp="Arrows/WASD or Swipe to move" />
    </div>
  );
}
