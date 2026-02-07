import { z } from 'zod';
import { insertRaceResultSchema, raceResults } from './schema';

export const api = {
  races: {
    create: {
      method: 'POST' as const,
      path: '/api/races' as const,
      input: insertRaceResultSchema,
      responses: {
        201: z.custom<typeof raceResults.$inferSelect>(),
        400: z.object({ message: z.string() }),
      },
    },
    listBest: {
      method: 'GET' as const,
      path: '/api/races/best' as const,
      responses: {
        200: z.array(z.custom<typeof raceResults.$inferSelect>()),
      },
    },
  },
};
