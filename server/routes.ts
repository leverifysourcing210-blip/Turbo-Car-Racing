import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post(api.races.create.path, async (req, res) => {
    try {
      const input = api.races.create.input.parse(req.body);
      const result = await storage.createRaceResult(input);
      res.status(201).json(result);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.message });
      }
      throw err;
    }
  });

  app.get(api.races.listBest.path, async (req, res) => {
    const results = await storage.getBestTimes();
    res.json(results);
  });

  return httpServer;
}
