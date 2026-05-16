import React, { useEffect, useRef, useState } from "react";
import { GameOverlay } from "@/components/GameOverlay";

const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;

const SHAPES = [
  [], // empty
  [[1,1,1,1]], // I
  [[1,1],[1,1]], // O
  [[0,1,0],[1,1,1]], // T
  [[0,1,1],[1,1,0]], // S
  [[1,1,0],[0,1,1]], // Z
  [[1,0,0],[1,1,1]], // J
  [[0,0,1],[1,1,1]]  // L
];

const COLORS = [
  "transparent",
  "#06b6d4", // cyan
  "#eab308", // yellow
  "#a855f7", // purple
  "#22c55e", // green
  "#ef4444", // red
  "#3b82f6", // blue
  "#f97316"  // orange
];

export default function Tetris() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const frameRef = useRef<number | null>(null);

  const createPiece = () => {
    const typeId = Math.floor(Math.random() * 7) + 1;
    return {
      shape: SHAPES[typeId],
      color: typeId,
      x: 3,
      y: 0
    };
  };

  const state = useRef({
    board: Array.from({length: ROWS}, () => Array(COLS).fill(0)),
    piece: createPiece(),
    dropCounter: 0,
    dropInterval: 1000,
    lastTime: 0
  });

  const reset = () => {
    state.current = {
      board: Array.from({length: ROWS}, () => Array(COLS).fill(0)),
      piece: createPiece(),
      dropCounter: 0,
      dropInterval: 1000,
      lastTime: performance.now()
    };
    setScore(0);
    setGameOver(false);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    canvas.width = COLS * BLOCK_SIZE;
    canvas.height = ROWS * BLOCK_SIZE;

    const collide = (board: number[][], piece: any) => {
      for (let y = 0; y < piece.shape.length; ++y) {
        for (let x = 0; x < piece.shape[y].length; ++x) {
          if (piece.shape[y][x] !== 0) {
            const boardY = y + piece.y;
            const boardX = x + piece.x;
            if (boardY >= ROWS || boardX < 0 || boardX >= COLS || (boardY >= 0 && board[boardY][boardX] !== 0)) {
              return true;
            }
          }
        }
      }
      return false;
    };

    const merge = (board: number[][], piece: any) => {
      piece.shape.forEach((row: number[], y: number) => {
        row.forEach((value, x) => {
          if (value !== 0) {
            board[y + piece.y][x + piece.x] = piece.color;
          }
        });
      });
    };

    const clearLines = () => {
      let linesCleared = 0;
      outer: for (let y = ROWS - 1; y >= 0; --y) {
        for (let x = 0; x < COLS; ++x) {
          if (state.current.board[y][x] === 0) continue outer;
        }
        const row = state.current.board.splice(y, 1)[0].fill(0);
        state.current.board.unshift(row);
        ++y;
        linesCleared++;
      }
      if (linesCleared > 0) {
        setScore(s => {
          const newScore = s + linesCleared * 100;
          state.current.dropInterval = Math.max(100, 1000 - Math.floor(newScore / 500) * 100);
          return newScore;
        });
      }
    };

    const drop = () => {
      state.current.piece.y++;
      if (collide(state.current.board, state.current.piece)) {
        state.current.piece.y--;
        merge(state.current.board, state.current.piece);
        clearLines();
        state.current.piece = createPiece();
        if (collide(state.current.board, state.current.piece)) {
          setGameOver(true);
        }
      }
      state.current.dropCounter = 0;
    };

    const move = (dir: number) => {
      state.current.piece.x += dir;
      if (collide(state.current.board, state.current.piece)) {
        state.current.piece.x -= dir;
      }
    };

    const rotate = () => {
      const p = state.current.piece;
      const originalShape = p.shape;
      p.shape = p.shape[0].map((_: any, i: number) => p.shape.map((row: number[]) => row[i]).reverse());
      
      let offset = 1;
      while (collide(state.current.board, p)) {
        p.x += offset;
        offset = -(offset + (offset > 0 ? 1 : -1));
        if (offset > p.shape[0].length) {
          p.shape = originalShape;
          p.x -= offset; // revert
          return;
        }
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameOver) return;
      if (e.key === "ArrowLeft") move(-1);
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowDown") drop();
      if (e.key === "ArrowUp") rotate();
    };
    window.addEventListener("keydown", handleKeyDown);

    let touchStartX = 0;
    let touchStartY = 0;
    canvas.addEventListener("touchstart", (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    });
    canvas.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > Math.abs(dy)) {
        if (dx > 30) move(1);
        else if (dx < -30) move(-1);
      } else {
        if (dy > 30) drop();
        else if (dy < -30) rotate();
      }
    });

    const loop = (time: number) => {
      const deltaTime = time - state.current.lastTime;
      state.current.lastTime = time;

      if (!gameOver) {
        state.current.dropCounter += deltaTime;
        if (state.current.dropCounter > state.current.dropInterval) {
          drop();
        }
      }

      ctx.fillStyle = "#111";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      const drawMatrix = (matrix: number[][], offset: {x: number, y: number}) => {
        matrix.forEach((row, y) => {
          row.forEach((value, x) => {
            if (value !== 0) {
              ctx.fillStyle = COLORS[value];
              ctx.fillRect((x + offset.x) * BLOCK_SIZE, (y + offset.y) * BLOCK_SIZE, BLOCK_SIZE-1, BLOCK_SIZE-1);
            }
          });
        });
      };

      drawMatrix(state.current.board, {x: 0, y: 0});
      drawMatrix(state.current.piece.shape, {x: state.current.piece.x, y: state.current.piece.y});

      frameRef.current = requestAnimationFrame(loop);
    };
    
    state.current.lastTime = performance.now();
    frameRef.current = requestAnimationFrame(loop);
    
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [gameOver]);

  return (
    <div className="flex items-center justify-center w-full h-full relative touch-none">
      <canvas ref={canvasRef} className="max-h-full rounded-xl shadow-xl object-contain border border-border" />
      <GameOverlay score={score} gameOver={gameOver} onRestart={reset} controlsHelp="Arrows move/rotate" />
    </div>
  );
}
