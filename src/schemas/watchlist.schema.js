import { z } from "zod";

export const addToWatchlistSchema = z.object({
  body: z.object({
    tmdbId: z.coerce.number().int().positive("tmdbId must be a positive integer"),
    status: z.enum(["PLANNED", "WATCHING", "WATCHED"]).default("PLANNED"),
    rating: z.coerce.number().int().min(1).max(10).optional(),
    notes: z.string().trim().max(500).optional(),
  }),
});

export const updateWatchlistItemSchema = z.object({
  params: z.object({
    itemId: z.string().uuid("Invalid watchlist item ID"),
  }),
  body: z
    .object({
      status: z.enum(["PLANNED", "WATCHING", "WATCHED"]).optional(),
      rating: z.coerce.number().int().min(1).max(10).nullable().optional(),
      notes: z.string().trim().max(500).nullable().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field must be provided for update",
    }),
});

export const watchlistItemIdParamSchema = z.object({
  params: z.object({
    itemId: z.string().uuid("Invalid watchlist item ID"),
  }),
});