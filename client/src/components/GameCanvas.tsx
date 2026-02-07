import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import confetti from "canvas-confetti";
import { useSaveRace } from "@/hooks/use-races";
import { Button } from "@/components/ui/button";
import { Play, RotateCcw, Home } from "lucide-react";

// --- Game Constants ---
const TRACK_WIDTH = 80;
const CAR_WIDTH = 12;
const CAR_LENGTH = 20;
const FRICTION = 0.96;
const ACCELERATION = 0.2;
const MAX_SPEED = 8;
const TURN_SPEED = 0.06;
const OFF_ROAD_FRICTION = 0.85;

// --- Track Data (Simple Waypoints) ---
// A simple oval track centered roughly on 800x600 canvas
const TRACK_POINTS = [
  { x: 100, y: 150 },
  { x: 700, y: 150 },
  { x: 700, y: 450 },
  { x: 100, y: 450 },
];
// Close the loop
const TRACK_PATH = [...TRACK_POINTS, TRACK_POINTS[0]];

function drawTrack(ctx: CanvasRenderingContext2D, width: number, height: number) {
  // Grass Background
  ctx.fillStyle = "#3a7a3a";
  ctx.fillRect(0, 0, width, height);

  // Draw Asphalt
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  
  // Border (Curb)
  ctx.lineWidth = TRACK_WIDTH + 16;
  ctx.strokeStyle = "#e02020"; // Red curb
  ctx.setLineDash([15, 15]);
  ctx.beginPath();
  ctx.moveTo(TRACK_PATH[0].x, TRACK_PATH[0].y);
  for (let i = 1; i < TRACK_PATH.length; i++) {
    ctx.lineTo(TRACK_PATH[i].x, TRACK_PATH[i].y);
  }
  ctx.stroke();
  
  ctx.strokeStyle = "#ffffff"; // White curb
  ctx.lineDashOffset = 15;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineDashOffset = 0;

  // Road Surface
  ctx.lineWidth = TRACK_WIDTH;
  ctx.strokeStyle = "#333333";
  ctx.stroke();

  // Center Line
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
  ctx.setLineDash([20, 30]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Start Line
  ctx.save();
  ctx.translate(400, 150); // Hardcoded start line pos
  ctx.fillStyle = "#ffffff";
  for(let i=0; i<4; i++) { // Checkered pattern
    for(let j=0; j<8; j++) {
      ctx.fillStyle = (i+j)%2===0 ? "#fff" : "#000";
      ctx.fillRect(-5 + i*10, -TRACK_WIDTH/2 + j*(TRACK_WIDTH/8), 10, TRACK_WIDTH/8);
    }
  }
  ctx.restore();
}

export function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<"ready" | "racing" | "finished">("ready");
  const [lap, setLap] = useState(1);
  const [speedDisplay, setSpeedDisplay] = useState(0);
  const [time, setTime] = useState(0);
  const [, setLocation] = useLocation();
  const saveRace = useSaveRace();

  // Game Loop Refs (to avoid closures in interval)
  const carRef = useRef({
    x: 400,
    y: 150,
    angle: -Math.PI / 2, // Facing LEFT initially
    speed: 0,
    maxSpeed: MAX_SPEED,
    lap: 1,
    lastCheckpoint: 0,
    checkpointCount: 0,
    startTime: 0,
  });

  const keysRef = useRef<Record<string, boolean>>({});
  const rafRef = useRef<number>(0);

  // --- Controls ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { keysRef.current[e.code] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { keysRef.current[e.code] = false; };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  const startGame = () => {
    carRef.current = {
      x: 360,
      y: 150,
      angle: 0, // Facing right
      speed: 0,
      maxSpeed: MAX_SPEED,
      lap: 1,
      lastCheckpoint: 0,
      checkpointCount: 0,
      startTime: Date.now(),
    };
    setLap(1);
    setTime(0);
    setGameState("racing");
  };

  // --- Main Loop ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const car = carRef.current;

    const update = () => {
      if (gameState === "racing") {
        setTime(Date.now() - car.startTime);

        // Input
        if (keysRef.current["KeyW"] || keysRef.current["ArrowUp"]) {
          car.speed += ACCELERATION;
        }
        if (keysRef.current["KeyS"] || keysRef.current["ArrowDown"]) {
          car.speed -= ACCELERATION;
        }

        // Turning (only if moving)
        if (Math.abs(car.speed) > 0.1) {
          const turnMultiplier = car.speed / car.maxSpeed;
          if (keysRef.current["KeyA"] || keysRef.current["ArrowLeft"]) {
            car.angle -= TURN_SPEED * Math.sign(car.speed);
          }
          if (keysRef.current["KeyD"] || keysRef.current["ArrowRight"]) {
            car.angle += TURN_SPEED * Math.sign(car.speed);
          }
        }

        // Physics
        car.speed *= FRICTION; // Normal friction

        // Off-road detection (Simple distance check from line segments)
        // Find distance to closest track segment
        let minDist = Infinity;
        for (let i = 0; i < TRACK_PATH.length - 1; i++) {
          const p1 = TRACK_PATH[i];
          const p2 = TRACK_PATH[i+1];
          // Distance from point to line segment
          const l2 = (p1.x - p2.x)**2 + (p1.y - p2.y)**2;
          if (l2 === 0) continue;
          let t = ((car.x - p1.x) * (p2.x - p1.x) + (car.y - p1.y) * (p2.y - p1.y)) / l2;
          t = Math.max(0, Math.min(1, t));
          const projX = p1.x + t * (p2.x - p1.x);
          const projY = p1.y + t * (p2.y - p1.y);
          const dist = Math.sqrt((car.x - projX)**2 + (car.y - projY)**2);
          minDist = Math.min(minDist, dist);
        }
        
        // If far from center line, heavy friction
        if (minDist > TRACK_WIDTH / 2) {
          car.speed *= OFF_ROAD_FRICTION;
        }

        car.x += Math.cos(car.angle) * car.speed;
        car.y += Math.sin(car.angle) * car.speed;

        setSpeedDisplay(Math.abs(Math.round(car.speed * 20))); // Fake MPH

        // Lap Counting (crossing x=400, y=150 moving right)
        // Simplified: Check distance to checkpoints
        // 0: start (400, 150), 1: bottom-right (700, 450), 2: bottom-left (100, 450), 3: top-left (100, 150)
        
        // Checkpoint 1 (Top Right Corner area)
        if (car.x > 600 && car.y < 200 && car.lastCheckpoint === 0) car.lastCheckpoint = 1;
        // Checkpoint 2 (Bottom Right)
        if (car.x > 600 && car.y > 400 && car.lastCheckpoint === 1) car.lastCheckpoint = 2;
        // Checkpoint 3 (Bottom Left)
        if (car.x < 200 && car.y > 400 && car.lastCheckpoint === 2) car.lastCheckpoint = 3;
        // Finish Line (Top, crossing x=400)
        if (car.x > 350 && car.x < 450 && car.y < 200 && car.lastCheckpoint === 3) {
          car.lastCheckpoint = 0;
          car.lap += 1;
          if (car.lap > 3) {
            setGameState("finished");
            confetti({
              particleCount: 150,
              spread: 70,
              origin: { y: 0.6 }
            });
            saveRace.mutate({
              playerName: "Player 1", // Could add input for this
              lapTimeMs: Date.now() - car.startTime
            });
          } else {
            setLap(car.lap);
          }
        }
      }

      // Draw
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Camera follow logic (optional, but requested simple, so fixed camera on small track fits better for MVP)
      // Actually, let's keep it fixed for simplicity/robustness on the MVP unless track is huge.
      // The track coordinates fit in 800x600 easily.
      drawTrack(ctx, canvas.width, canvas.height);

      // Draw Car
      ctx.save();
      ctx.translate(car.x, car.y);
      ctx.rotate(car.angle);
      
      // Shadow
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.fillRect(-CAR_LENGTH/2 + 4, -CAR_WIDTH/2 + 4, CAR_LENGTH, CAR_WIDTH);

      // Body
      ctx.fillStyle = "#ff0055"; // Car Color
      ctx.beginPath();
      ctx.roundRect(-CAR_LENGTH/2, -CAR_WIDTH/2, CAR_LENGTH, CAR_WIDTH, 3);
      ctx.fill();
      
      // Windshield
      ctx.fillStyle = "#33ccff";
      ctx.fillRect(0, -CAR_WIDTH/2 + 2, 6, CAR_WIDTH - 4);
      
      // Headlights
      ctx.fillStyle = "#ffffaa";
      ctx.fillRect(CAR_LENGTH/2 - 2, -CAR_WIDTH/2 + 1, 2, 3);
      ctx.fillRect(CAR_LENGTH/2 - 2, CAR_WIDTH/2 - 4, 2, 3);

      ctx.restore();

      // Debug / Request Frame
      rafRef.current = requestAnimationFrame(update);
    };

    rafRef.current = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafRef.current);
  }, [gameState, saveRace]);

  return (
    <div className="relative w-full max-w-4xl mx-auto aspect-[4/3] bg-black rounded-xl overflow-hidden shadow-2xl border-4 border-slate-800">
      <canvas 
        ref={canvasRef} 
        width={800} 
        height={600} 
        className="w-full h-full object-contain bg-[#3a7a3a]"
      />

      {/* HUD Overlay */}
      <div className="absolute top-4 left-4 right-4 flex justify-between font-mono text-white text-shadow-glow pointer-events-none">
        <div className="bg-black/50 p-2 rounded border border-white/10 backdrop-blur-sm">
          <div className="text-xs text-muted-foreground uppercase">Speed</div>
          <div className="text-3xl font-bold text-cyan-400">{speedDisplay} <span className="text-sm">MPH</span></div>
        </div>

        <div className="bg-black/50 p-2 rounded border border-white/10 backdrop-blur-sm">
          <div className="text-xs text-muted-foreground uppercase">Time</div>
          <div className="text-3xl font-bold text-yellow-400">{(time / 1000).toFixed(2)}s</div>
        </div>

        <div className="bg-black/50 p-2 rounded border border-white/10 backdrop-blur-sm">
          <div className="text-xs text-muted-foreground uppercase">Lap</div>
          <div className="text-3xl font-bold text-primary">{Math.min(lap, 3)}<span className="text-lg text-white">/3</span></div>
        </div>
      </div>

      {/* Game Overlays */}
      {gameState === "ready" && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-10 text-white">
          <h2 className="text-6xl font-display mb-8 text-transparent bg-clip-text bg-gradient-to-br from-yellow-400 to-orange-600 drop-shadow-lg">
            READY?
          </h2>
          <div className="flex gap-4">
            <Button 
              size="lg" 
              onClick={startGame}
              className="text-xl px-12 py-8 bg-primary hover:bg-primary/90 font-display animate-pulse"
            >
              <Play className="mr-2 h-6 w-6" /> START ENGINE
            </Button>
          </div>
          <div className="mt-8 text-muted-foreground font-mono text-sm grid grid-cols-2 gap-x-8 gap-y-2 text-center">
            <span>WASD / Arrows</span> <span>Drive</span>
            <span>SPACE</span> <span>Brake</span>
          </div>
        </div>
      )}

      {gameState === "finished" && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center z-10 text-white animate-in fade-in duration-500">
          <h2 className="text-5xl font-display mb-2 text-primary">FINISH!</h2>
          <p className="text-2xl font-mono mb-8 text-yellow-400">Total Time: {(time / 1000).toFixed(2)}s</p>
          
          <div className="flex gap-4">
            <Button 
              size="lg" 
              variant="outline"
              onClick={startGame}
              className="font-mono text-lg border-white/20 hover:bg-white/10 hover:text-white"
            >
              <RotateCcw className="mr-2 h-5 w-5" /> RESTART
            </Button>
            <Button 
              size="lg" 
              onClick={() => setLocation("/results")}
              className="font-mono text-lg bg-cyan-600 hover:bg-cyan-700"
            >
              <Home className="mr-2 h-5 w-5" /> LEADERBOARD
            </Button>
          </div>
        </div>
      )}
      
      {/* CRT Effect Overlay */}
      <div className="absolute inset-0 pointer-events-none crt-scanline opacity-30 mix-blend-overlay"></div>
    </div>
  );
}
