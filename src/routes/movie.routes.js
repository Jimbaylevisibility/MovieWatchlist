import { Router } from "express";
import { searchMovies } from "../controllers/movie.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { searchMoviesSchema } from "../schemas/movie.schema.js";

const router = Router();

router.get("/search", authenticate, validate(searchMoviesSchema), searchMovies);

export default router;