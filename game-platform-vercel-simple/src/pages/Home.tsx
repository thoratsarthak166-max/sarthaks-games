import React, { useState } from "react";
import { Link } from "wouter";
import { GAMES } from "@/lib/games";
import { GameCard } from "@/components/GameCard";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export default function Home() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("All");

  const filteredGames = GAMES.filter((g) => {
    const matchesSearch = g.title.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "All" || g.category === category;
    return matchesSearch && matchesCategory;
  });

  const categories = ["All", ...Array.from(new Set(GAMES.map((g) => g.category)))];

  return (
    <div className="min-h-[100dvh] w-full bg-background text-foreground font-sans">
      <header className="border-b border-border bg-card/30 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl">G</div>
            <h1 className="text-xl font-bold tracking-tight text-primary">GameVault</h1>
          </div>
          <div className="relative w-64 hidden sm:block">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search games..."
              className="pl-9 bg-muted/50 border-border"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <section className="mb-12 relative rounded-2xl overflow-hidden bg-gradient-to-r from-primary/20 to-accent/20 border border-border p-8 sm:p-12 flex flex-col items-center justify-center text-center">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiLz48L3N2Zz4=')] [mask-image:linear-gradient(to_bottom,white,transparent)]" />
          <h2 className="text-4xl sm:text-5xl font-black mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent relative z-10">
            Welcome to the Arcade
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl relative z-10">
            Instant browser games. No installs. Pure retro energy.
          </p>
        </section>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <h3 className="text-2xl font-bold">All Games</h3>
          <ToggleGroup type="single" value={category} onValueChange={(v) => v && setCategory(v)} className="flex-wrap justify-start">
            {categories.map((c) => (
              <ToggleGroupItem key={c} value={c} className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">
                {c}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        {filteredGames.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            No games found.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredGames.map((game, i) => (
              <div key={game.slug} className="animate-in fade-in zoom-in slide-in-from-bottom-4" style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'both' }}>
                <GameCard {...game} />
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
