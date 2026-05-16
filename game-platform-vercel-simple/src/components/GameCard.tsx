import React from "react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface GameCardProps {
  slug: string;
  title: string;
  description: string;
  category: string;
  color: string;
}

export function GameCard({ slug, title, description, category, color }: GameCardProps) {
  return (
    <Link href={`/game/${slug}`}>
      <Card className="overflow-hidden border-border bg-card/50 backdrop-blur-md hover:border-primary/50 transition-all duration-300 group cursor-pointer h-full hover:shadow-[0_0_20px_rgba(139,92,246,0.3)]">
        <div className={`h-40 w-full bg-gradient-to-br ${color} opacity-80 group-hover:opacity-100 transition-opacity duration-300 relative`}>
          <div className="absolute inset-0 bg-black/20" />
        </div>
        <CardContent className="p-4">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors">{title}</h3>
            <Badge variant="secondary" className="bg-secondary/50">{category}</Badge>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
