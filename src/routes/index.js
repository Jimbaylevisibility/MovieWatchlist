import { Router } from "express";
import authRoutes from "./auth.routes.js";
import movieRoutes from "./movie.routes.js";
import watchlistRoutes from "./watchlist.routes.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

router.use("/auth", authRoutes);
router.use("/movies", movieRoutes);
router.use("/watchlist", watchlistRoutes);

export default router;