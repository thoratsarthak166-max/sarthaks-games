import React, { Suspense } from "react";
import { useParams, Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

type GameSlug =
  | "snake"
  | "flappy"
  | "tetris"
  | "car-runner"
  | "2048"
  | "pong"
  | "space-shooter"
  | "memory"
  | "stack"
  | "crossy";

const games = {
  snake: React.lazy(() => import("@/games/snake")),
  flappy: React.lazy(() => import("@/games/flappy")),
  tetris: React.lazy(() => import("@/games/tetris")),
  "car-runner": React.lazy(() => import("@/games/car-runner")),
  "2048": React.lazy(() => import("@/games/2048")),
  pong: React.lazy(() => import("@/games/pong")),
  "space-shooter": React.lazy(() => import("@/games/space-shooter")),
  memory: React.lazy(() => import("@/games/memory")),
  stack: React.lazy(() => import("@/games/stack")),
  crossy: React.lazy(() => import("@/games/crossy")),
} satisfies Record<GameSlug, React.LazyExoticComponent<React.ComponentType>>;

function isGameSlug(slug: string | undefined): slug is GameSlug {
  return Boolean(slug && slug in games);
}

export default function GamePage() {
  const { slug } = useParams<{ slug: string }>();

  const GameComponent = isGameSlug(slug) ? games[slug] : null;

  return (
    <div className="min-h-[100dvh] w-full bg-background text-foreground flex flex-col">
      <header className="h-14 border-b border-border bg-card/30 backdrop-blur-xl flex items-center px-4 z-50">
        <Link href="/">
          <Button variant="ghost" size="sm" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Arcade
          </Button>
        </Link>
        <div className="ml-auto font-bold text-primary capitalize">{slug?.replace("-", " ")}</div>
      </header>

      <main className="flex-1 relative bg-black flex items-center justify-center overflow-hidden">
        <Suspense fallback={<div className="text-primary animate-pulse">Loading Game...</div>}>
          {GameComponent ? <GameComponent /> : <div className="text-destructive">Game Not Found</div>}
        </Suspense>
      </main>
    </div>
  );
}
