import { z } from "zod";

export const searchMoviesSchema = z.object({
  query: z.object({
    q: z.string().trim().min(1, "Search query 'q' is required").max(120),
    page: z.coerce.number().int().min(1).max(500).default(1),
  }),
});