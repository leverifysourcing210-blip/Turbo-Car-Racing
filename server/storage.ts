import { db } from "./db";
import { raceResults, type InsertRaceResult, type RaceResult } from "@shared/schema";
import { desc } from "drizzle-orm";

export interface IStorage {
  createRaceResult(result: InsertRaceResult): Promise<RaceResult>;
  getBestTimes(limit?: number): Promise<RaceResult[]>;
}

export class DatabaseStorage implements IStorage {
  async createRaceResult(result: InsertRaceResult): Promise<RaceResult> {
    const [newResult] = await db
      .insert(raceResults)
      .values(result)
      .returning();
    return newResult;
  }

  async getBestTimes(limit = 10): Promise<RaceResult[]> {
    return await db
      .select()
      .from(raceResults)
      .orderBy(desc(raceResults.lapTimeMs)) // Actually, racing is MIN time best? Or MAX? 
      // Usually racing is lowest time is best. But if it's "Arcade", maybe score? 
      // User said "End screen showing final time". 
      // So sorting by ASC lapTimeMs is better for "Best Times" (Fastest).
      // Let's change to ASC.
      .limit(limit);
  }
}

// Fixed implementation for ASC sort for racing times
export class RacingStorage implements IStorage {
    async createRaceResult(result: InsertRaceResult): Promise<RaceResult> {
        const [newResult] = await db
          .insert(raceResults)
          .values(result)
          .returning();
        return newResult;
      }
    
      async getBestTimes(limit = 10): Promise<RaceResult[]> {
        return await db
          .select()
          .from(raceResults)
          .orderBy(raceResults.lapTimeMs) // ASC for fastest time
          .limit(limit);
      } 
}

export const storage = new RacingStorage();
