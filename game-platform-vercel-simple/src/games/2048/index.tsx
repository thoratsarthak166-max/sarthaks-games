import React, { useEffect, useState, useCallback } from "react";
import { GameOverlay } from "@/components/GameOverlay";

export default function Game2048() {
  const [board, setBoard] = useState<number[][]>(() => {
    const b = Array.from({length: 4}, () => Array(4).fill(0));
    b[Math.floor(Math.random()*4)][Math.floor(Math.random()*4)] = 2;
    let empty = [];
    for(let r=0; r<4; r++) for(let c=0; c<4; c++) if(b[r][c]===0) empty.push({r,c});
    if(empty.length>0) {
      let rnd = empty[Math.floor(Math.random()*empty.length)];
      b[rnd.r][rnd.c] = Math.random() > 0.1 ? 2 : 4;
    }
    return b;
  });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);

  const reset = () => {
    const b = Array.from({length: 4}, () => Array(4).fill(0));
    b[Math.floor(Math.random()*4)][Math.floor(Math.random()*4)] = 2;
    setBoard(b);
    setScore(0);
    setGameOver(false);
  };

  const move = useCallback((dir: 'UP'|'DOWN'|'LEFT'|'RIGHT') => {
    if (gameOver) return;
    
    let newBoard = board.map(row => [...row]);
    let moved = false;
    let points = 0;

    const slide = (row: number[]) => {
      let arr = row.filter(val => value => val);
      let missing = 4 - arr.length;
      let zeros = Array(missing).fill(0);
      return arr.concat(zeros);
    };

    const combine = (row: number[]) => {
      for (let i = 0; i < 3; i++) {
        if (row[i] !== 0 && row[i] === row[i+1]) {
          row[i] *= 2;
          points += row[i];
          row[i+1] = 0;
        }
      }
      return row;
    };

    if (dir === 'LEFT' || dir === 'RIGHT') {
      for (let i = 0; i < 4; i++) {
        let row = newBoard[i];
        if (dir === 'RIGHT') row.reverse();
        let filtered = row.filter(v => v);
        let combined = combine(filtered);
        let slided = slide(combined.filter(v => v));
        if (dir === 'RIGHT') slided.reverse();
        
        if (newBoard[i].join(',') !== slided.join(',')) moved = true;
        newBoard[i] = slided;
      }
    } else {
      for (let i = 0; i < 4; i++) {
        let col = [newBoard[0][i], newBoard[1][i], newBoard[2][i], newBoard[3][i]];
        if (dir === 'DOWN') col.reverse();
        let filtered = col.filter(v => v);
        let combined = combine(filtered);
        let slided = slide(combined.filter(v => v));
        if (dir === 'DOWN') slided.reverse();
        
        for (let j = 0; j < 4; j++) {
          if (newBoard[j][i] !== slided[j]) moved = true;
          newBoard[j][i] = slided[j];
        }
      }
    }

    if (moved) {
      // Spawn new
      let empty = [];
      for(let r=0; r<4; r++) for(let c=0; c<4; c++) if(newBoard[r][c]===0) empty.push({r,c});
      if(empty.length>0) {
        let rnd = empty[Math.floor(Math.random()*empty.length)];
        newBoard[rnd.r][rnd.c] = Math.random() > 0.1 ? 2 : 4;
      }
      setBoard(newBoard);
      if (points > 0) setScore(s => s + points);

      // Check game over
      let isGameOver = true;
      for(let r=0; r<4; r++) {
        for(let c=0; c<4; c++) {
          if (newBoard[r][c] === 0) isGameOver = false;
          if (r<3 && newBoard[r][c] === newBoard[r+1][c]) isGameOver = false;
          if (c<3 && newBoard[r][c] === newBoard[r][c+1]) isGameOver = false;
        }
      }
      if (isGameOver) setGameOver(true);
    }
  }, [board, gameOver]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') move('UP');
      if (e.key === 'ArrowDown') move('DOWN');
      if (e.key === 'ArrowLeft') move('LEFT');
      if (e.key === 'ArrowRight') move('RIGHT');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [move]);

  let touchStartX = 0;
  let touchStartY = 0;
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 30) move('RIGHT');
      else if (dx < -30) move('LEFT');
    } else {
      if (dy > 30) move('DOWN');
      else if (dy < -30) move('UP');
    }
  };

  const getTileColor = (val: number) => {
    const colors: Record<number, string> = {
      2: "bg-zinc-700 text-zinc-100",
      4: "bg-zinc-600 text-zinc-100",
      8: "bg-orange-500 text-white",
      16: "bg-orange-600 text-white",
      32: "bg-red-500 text-white",
      64: "bg-red-600 text-white",
      128: "bg-yellow-500 text-white",
      256: "bg-yellow-600 text-white",
      512: "bg-green-500 text-white",
      1024: "bg-green-600 text-white",
      2048: "bg-purple-500 text-white shadow-[0_0_20px_rgba(168,85,247,0.8)]"
    };
    return colors[val] || "bg-zinc-800";
  };

  return (
    <div className="flex items-center justify-center w-full h-full relative touch-none" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
      <div className="w-80 h-80 bg-zinc-900 rounded-xl grid grid-cols-4 grid-rows-4 gap-2 p-2 border border-border">
        {board.map((row, r) => 
          row.map((cell, c) => (
            <div key={`${r}-${c}`} className={`rounded-lg flex items-center justify-center font-bold text-2xl transition-all duration-150 ${getTileColor(cell)}`}>
              {cell !== 0 ? cell : ""}
            </div>
          ))
        )}
      </div>
      <GameOverlay score={score} gameOver={gameOver} onRestart={reset} controlsHelp="Swipe or Arrows to move" />
    </div>
  );
}
