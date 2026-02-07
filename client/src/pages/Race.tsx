import { GameCanvas } from "@/components/GameCanvas";
import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Race() {
  return (
    <div className="min-h-screen bg-neutral-900 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-4xl mb-4 flex justify-between items-center">
        <Link href="/">
          <Button variant="ghost" className="text-muted-foreground hover:text-white">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Menu
          </Button>
        </Link>
        <h2 className="text-xl font-display text-white tracking-widest uppercase opacity-50">
          Circuit 1: Oval Speedway
        </h2>
      </div>

      <GameCanvas />

      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 text-center max-w-2xl w-full opacity-60">
        <div className="bg-white/5 p-3 rounded border border-white/5">
          <span className="block text-2xl font-bold text-white mb-1">W / ↑</span>
          <span className="text-xs uppercase tracking-wider text-muted-foreground">Accelerate</span>
        </div>
        <div className="bg-white/5 p-3 rounded border border-white/5">
          <span className="block text-2xl font-bold text-white mb-1">S / ↓</span>
          <span className="text-xs uppercase tracking-wider text-muted-foreground">Brake</span>
        </div>
        <div className="bg-white/5 p-3 rounded border border-white/5">
          <span className="block text-2xl font-bold text-white mb-1">A / ←</span>
          <span className="text-xs uppercase tracking-wider text-muted-foreground">Turn Left</span>
        </div>
        <div className="bg-white/5 p-3 rounded border border-white/5">
          <span className="block text-2xl font-bold text-white mb-1">D / →</span>
          <span className="text-xs uppercase tracking-wider text-muted-foreground">Turn Right</span>
        </div>
      </div>
    </div>
  );
}
