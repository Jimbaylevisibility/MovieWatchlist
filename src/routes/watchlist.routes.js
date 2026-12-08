import { Router } from "express";
import {
  listWatchlist,
  addMovieToWatchlist,
  updateWatchlistItem,
  removeWatchlistItem,
} from "../controllers/watchlist.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  addToWatchlistSchema,
  updateWatchlistItemSchema,
  watchlistItemIdParamSchema,
} from "../schemas/watchlist.schema.js";

const router = Router();

router.use(authenticate);

router.get("/", listWatchlist);
router.post("/", validate(addToWatchlistSchema), addMovieToWatchlist);
router.patch("/:itemId", validate(updateWatchlistItemSchema), updateWatchlistItem);
router.delete("/:itemId", validate(watchlistItemIdParamSchema), removeWatchlistItem);

export default router;