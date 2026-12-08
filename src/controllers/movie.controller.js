import { searchTmdbMovies } from "../services/tmdb.service.js";

export async function searchMovies(req, res, next) {
  try {
    const { q, page } = req.query;
    const results = await searchTmdbMovies(q, page);
    return res.status(200).json(results);
  } catch (error) {
    return next(error);
  }
}