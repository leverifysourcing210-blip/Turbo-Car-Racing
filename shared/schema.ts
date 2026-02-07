import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const raceResults = pgTable("race_results", {
  id: serial("id").primaryKey(),
  playerName: text("player_name").notNull().default("Player 1"),
  lapTimeMs: integer("lap_time_ms").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertRaceResultSchema = createInsertSchema(raceResults).omit({ 
  id: true, 
  createdAt: true 
});

export type RaceResult = typeof raceResults.$inferSelect;
export type InsertRaceResult = z.infer<typeof insertRaceResultSchema>;
