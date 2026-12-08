import { db } from "../prisma/db.js";
import { fetchTmdbMovieDetails } from "../services/tmdb.service.js";
import { AppError } from "../middleware/error.middleware.js";

export async function listWatchlist(req, res, next) {
  try {
    const items = await db.orm.public.WatchlistItem.findMany({
      where: { userId: req.user.id },
      include: {
        movie: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({
      count: items.length,
      items,
    });
  } catch (error) {
    return next(error);
  }
}

export async function addMovieToWatchlist(req, res, next) {
  try {
    const { tmdbId, status, rating, notes } = req.body;
    const userId = req.user.id;

    // 1. Check if movie metadata is already cached in Postgres; otherwise fetch from TMDB
    let movie = await db.orm.public.Movie.findUnique({
      where: { tmdbId },
    });

    if (!movie) {
      const tmdbDetails = await fetchTmdbMovieDetails(tmdbId);
      movie = await db.orm.public.Movie.create({
        data: {
          tmdbId: tmdbDetails.tmdbId,
          title: tmdbDetails.title,
          overview: tmdbDetails.overview,
          releaseDate: tmdbDetails.releaseDate,
          posterPath: tmdbDetails.posterPath,
          backdropPath: tmdbDetails.backdropPath,
          runtime: tmdbDetails.runtime,
          voteAverage: tmdbDetails.voteAverage,
          genres: tmdbDetails.genres,
        },
      });
    }

    // 2. Prevent duplicate entries for the same user and movie
    const existingItem = await db.orm.public.WatchlistItem.findUnique({
      where: {
        userId_movieId: {
          userId,
          movieId: movie.id,
        },
      },
    });

    if (existingItem) {
      throw new AppError(409, "Movie is already in your watchlist", "AlreadyInWatchlist");
    }

    // 3. Create watchlist entry linked to enriched movie record
    const createdItem = await db.orm.public.WatchlistItem.create({
      data: {
        userId,
        movieId: movie.id,
        status,
        rating: rating ?? null,
        notes: notes ?? null,
      },
      include: {
        movie: true,
      },
    });

    return res.status(201).json({
      message: "Movie added to watchlist",
      item: createdItem,
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateWatchlistItem(req, res, next) {
  try {
    const { itemId } = req.params;
    const userId = req.user.id;

    const existingItem = await db.orm.public.WatchlistItem.findUnique({
      where: { id: itemId },
    });

    if (!existingItem) {
      throw new AppError(404, "Watchlist item not found", "WatchlistItemNotFound");
    }

    if (existingItem.userId !== userId) {
      throw new AppError(403, "You do not own this watchlist item", "Forbidden");
    }

    const updatedItem = await db.orm.public.WatchlistItem.update({
      where: { id: itemId },
      data: req.body,
      include: {
        movie: true,
      },
    });

    return res.status(200).json({
      message: "Watchlist item updated",
      item: updatedItem,
    });
  } catch (error) {
    return next(error);
  }
}

export async function removeWatchlistItem(req, res, next) {
  try {
    const { itemId } = req.params;
    const userId = req.user.id;

    const existingItem = await db.orm.public.WatchlistItem.findUnique({
      where: { id: itemId },
    });

    if (!existingItem) {
      throw new AppError(404, "Watchlist item not found", "WatchlistItemNotFound");
    }

    if (existingItem.userId !== userId) {
      throw new AppError(403, "You do not own this watchlist item", "Forbidden");
    }

    await db.orm.public.WatchlistItem.delete({
      where: { id: itemId },
    });

    return res.status(200).json({
      message: "Movie removed from watchlist",
    });
  } catch (error) {
    return next(error);
  }
}