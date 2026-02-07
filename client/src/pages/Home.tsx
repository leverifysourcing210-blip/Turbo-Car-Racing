import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Trophy, Flag } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center relative overflow-hidden">
      {/* Dynamic Background */}
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-700 via-slate-900 to-black pointer-events-none"></div>
      <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] pointer-events-none"></div>
      
      <div className="z-10 text-center space-y-8 animate-in zoom-in-95 duration-500">
        <div className="space-y-2">
          <h1 className="text-8xl md:text-9xl font-display italic text-transparent bg-clip-text bg-gradient-to-b from-white via-gray-200 to-gray-500 drop-shadow-[0_5px_5px_rgba(0,0,0,0.8)] transform -skew-x-12">
            TURBO
            <br />
            <span className="text-primary bg-clip-text bg-gradient-to-b from-primary via-red-500 to-red-800">RACER</span>
          </h1>
          <p className="text-xl md:text-2xl font-mono text-cyan-400 tracking-widest uppercase">
            8-Bit Arcade Championship
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mt-12">
          <Link href="/race">
            <Button className="w-64 h-20 text-2xl font-bold uppercase tracking-wider rounded-none skew-x-[-10deg] hover:skew-x-[-5deg] transition-all bg-yellow-500 hover:bg-yellow-400 text-black border-b-8 border-yellow-700 active:border-b-0 active:translate-y-2 shadow-[0_0_30px_rgba(234,179,8,0.4)]">
              <Flag className="mr-3 h-8 w-8" /> Start Race
            </Button>
          </Link>
          
          <Link href="/results">
            <Button variant="outline" className="w-64 h-20 text-xl font-bold uppercase tracking-wider rounded-none skew-x-[-10deg] hover:skew-x-[-5deg] transition-all border-2 border-white/20 bg-transparent hover:bg-white/5 text-white backdrop-blur-sm">
              <Trophy className="mr-3 h-6 w-6 text-yellow-500" /> Leaderboard
            </Button>
          </Link>
        </div>
      </div>

      {/* Footer Decoration */}
      <div className="absolute bottom-0 w-full h-24 bg-gradient-to-t from-black to-transparent flex justify-center items-end pb-6 opacity-50">
        <div className="flex gap-2">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className={`w-8 h-8 ${i % 2 === 0 ? 'bg-white' : 'bg-black'} skew-x-[-20deg]`} />
          ))}
        </div>
      </div>
    </div>
  );
}
