import React, { useState, useEffect } from "react";
import { GameOverlay } from "@/components/GameOverlay";

const ICONS = ["A", "B", "C", "D", "E", "F", "G", "H"];
const generateDeck = () => {
  const deck = [...ICONS, ...ICONS]
    .sort(() => Math.random() - 0.5)
    .map((icon, id) => ({ id, icon, isFlipped: false, isMatched: false }));
  return deck;
};

export default function MemoryMatch() {
  const [deck, setDeck] = useState(generateDeck);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0); // number of moves

  useEffect(() => {
    if (flipped.length === 2) {
      const [first, second] = flipped;
      if (deck[first].icon === deck[second].icon) {
        setDeck(prev => prev.map((card, idx) => 
          (idx === first || idx === second) ? { ...card, isMatched: true } : card
        ));
        setFlipped([]);
        
        // Check win
        if (deck.filter(c => c.isMatched).length === 14) { // 14 because 2 are just matched
          setGameOver(true);
        }
      } else {
        setTimeout(() => {
          setDeck(prev => prev.map((card, idx) => 
            (idx === first || idx === second) ? { ...card, isFlipped: false } : card
          ));
          setFlipped([]);
        }, 800);
      }
    }
  }, [flipped, deck]);

  const reset = () => {
    setDeck(generateDeck());
    setFlipped([]);
    setScore(0);
    setGameOver(false);
  };

  const handleCardClick = (id: number) => {
    if (flipped.length === 2 || deck[id].isFlipped || deck[id].isMatched || gameOver) return;
    
    setDeck(prev => prev.map(c => c.id === id ? { ...c, isFlipped: true } : c));
    setFlipped(prev => [...prev, id]);
    if (flipped.length === 0) setScore(s => s + 1); // increment move count on first flip
  };

  return (
    <div className="flex items-center justify-center w-full h-full relative touch-none">
      <div className="w-96 h-96 grid grid-cols-4 gap-3 p-3">
        {deck.map((card) => (
          <div 
            key={card.id} 
            className={`rounded-xl cursor-pointer transition-all duration-300 transform perspective-1000 ${
              card.isFlipped || card.isMatched 
                ? "bg-primary text-primary-foreground shadow-[0_0_15px_rgba(139,92,246,0.5)] rotate-y-180" 
                : "bg-card border border-border hover:bg-card/80 hover:scale-105"
            } flex items-center justify-center text-4xl font-black`}
            onClick={() => handleCardClick(card.id)}
            style={{ transformStyle: 'preserve-3d' }}
          >
            {(card.isFlipped || card.isMatched) ? card.icon : ""}
          </div>
        ))}
      </div>
      <GameOverlay score={score} gameOver={gameOver} onRestart={reset} controlsHelp="Match the pairs (Score = moves)" />
    </div>
  );
}
