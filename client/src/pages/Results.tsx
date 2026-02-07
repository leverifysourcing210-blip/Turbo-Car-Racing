import { Link } from "wouter";
import { useBestRaces } from "@/hooks/use-races";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Play, Medal, Timer, Calendar } from "lucide-react";
import { Card } from "@/components/ui/card";
import { format } from "date-fns";

export default function Results() {
  const { data: races, isLoading, isError } = useBestRaces();

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center py-12 px-4 relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-slate-950 to-slate-950 pointer-events-none"></div>

      <div className="z-10 w-full max-w-2xl space-y-8 animate-in slide-in-from-bottom-8 duration-500">
        <div className="flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" className="text-muted-foreground hover:text-white">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>
          </Link>
          <h1 className="text-4xl font-display text-white">Leaderboard</h1>
        </div>

        <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-md overflow-hidden shadow-2xl">
          <div className="p-6">
            <div className="grid grid-cols-12 gap-4 text-xs font-mono uppercase tracking-widest text-muted-foreground mb-4 px-4">
              <div className="col-span-1">#</div>
              <div className="col-span-5">Driver</div>
              <div className="col-span-3 text-right">Lap Time</div>
              <div className="col-span-3 text-right">Date</div>
            </div>

            <div className="space-y-2">
              {isLoading && (
                <div className="text-center py-12 text-muted-foreground animate-pulse">
                  Loading telemetry data...
                </div>
              )}

              {isError && (
                <div className="text-center py-12 text-red-400">
                  Failed to load rankings.
                </div>
              )}

              {races?.map((race, index) => (
                <div 
                  key={race.id} 
                  className={`
                    grid grid-cols-12 gap-4 p-4 rounded-lg items-center transition-all hover:scale-[1.01]
                    ${index === 0 ? 'bg-gradient-to-r from-yellow-500/20 to-transparent border border-yellow-500/30' : 
                      index === 1 ? 'bg-gradient-to-r from-slate-400/20 to-transparent border border-slate-400/30' : 
                      index === 2 ? 'bg-gradient-to-r from-orange-700/20 to-transparent border border-orange-700/30' : 
                      'bg-slate-800/40 hover:bg-slate-800/60 border border-transparent'}
                  `}
                >
                  <div className="col-span-1 font-display text-xl text-white">
                    {index === 0 && <Medal className="w-5 h-5 text-yellow-500 inline mr-1" />}
                    {index === 1 && <Medal className="w-5 h-5 text-slate-400 inline mr-1" />}
                    {index === 2 && <Medal className="w-5 h-5 text-orange-600 inline mr-1" />}
                    {index > 2 && <span className="text-muted-foreground w-6 inline-block text-center">{index + 1}</span>}
                  </div>
                  <div className="col-span-5 font-bold text-white flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${index < 3 ? 'bg-green-400 animate-pulse' : 'bg-slate-600'}`} />
                    {race.playerName}
                  </div>
                  <div className="col-span-3 text-right font-mono text-cyan-400 flex items-center justify-end gap-2">
                    <Timer className="w-3 h-3 opacity-50" />
                    {(race.lapTimeMs / 1000).toFixed(2)}s
                  </div>
                  <div className="col-span-3 text-right font-mono text-xs text-muted-foreground flex items-center justify-end gap-2">
                    {format(new Date(race.createdAt || Date.now()), "MMM d")}
                  </div>
                </div>
              ))}

              {!isLoading && races?.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  No records yet. Be the first to set a time!
                </div>
              )}
            </div>
          </div>
        </Card>

        <div className="flex justify-center">
          <Link href="/race">
            <Button className="w-full md:w-auto px-8 py-6 text-xl font-display uppercase tracking-wider bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25">
              <Play className="mr-2 h-6 w-6" /> Race Again
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
