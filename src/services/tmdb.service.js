import axios from "axios";
import { env } from "../config/env.js";
import { AppError } from "../middleware/error.middleware.js";

const tmdbClient = axios.create({
  baseURL: env.TMDB_BASE_URL,
  timeout: 8000,
  headers: {
    Authorization: `Bearer ${env.TMDB_ACCESS_TOKEN}`,
    Accept: "application/json",
  },
});

function mapTmdbAxiosError(error, contextMessage) {
  if (axios.isAxiosError(error)) {
    if (error.response) {
      const status = error.response.status;
      const tmdbMessage =
        error.response.data?.status_message || error.response.data?.message || error.message;

      if (status === 404) {
        return new AppError(404, "Requested movie was not found on TMDB", "TmdbNotFound");
      }
      if (status === 401 || status === 403) {
        return new AppError(502, "TMDB authentication failed on server", "TmdbAuthError");
      }
      if (status === 429) {
        return new AppError(429, "TMDB rate limit exceeded; try again shortly", "TmdbRateLimited");
      }
      return new AppError(502, `${contextMessage}: ${tmdbMessage}`, "TmdbUpstreamError");
    }

    if (error.code === "ECONNABORTED") {
      return new AppError(504, `${contextMessage}: TMDB request timed out`, "TmdbTimeout");
    }

    return new AppError(502, `${contextMessage}: unable to reach TMDB`, "TmdbNetworkError");
  }

  return new AppError(500, contextMessage, "InternalError");
}

export async function searchTmdbMovies(query, page = 1) {
  try {
    const response = await tmdbClient.get("/search/movie", {
      params: {
        query,
        page,
        include_adult: false,
        language: "en-US",
      },
    });

    const data = response.data;
    return {
      page: data.page,
      totalPages: data.total_pages,
      totalResults: data.total_results,
      results: (data.results || []).map((movie) => ({
        tmdbId: movie.id,
        title: movie.title,
        overview: movie.overview || null,
        releaseDate: movie.release_date || null,
        posterPath: movie.poster_path || null,
        backdropPath: movie.backdrop_path || null,
        voteAverage: typeof movie.vote_average === "number" ? movie.vote_average : null,
      })),
    };
  } catch (error) {
    throw mapTmdbAxiosError(error, "Failed to search movies on TMDB");
  }
}

export async function fetchTmdbMovieDetails(tmdbId) {
  try {
    const response = await tmdbClient.get(`/movie/${tmdbId}`, {
      params: {
        language: "en-US",
      },
    });

    const movie = response.data;
    return {
      tmdbId: movie.id,
      title: movie.title,
      overview: movie.overview || null,
      releaseDate: movie.release_date || null,
      posterPath: movie.poster_path || null,
      backdropPath: movie.backdrop_path || null,
      runtime: typeof movie.runtime === "number" ? movie.runtime : null,
      voteAverage: typeof movie.vote_average === "number" ? movie.vote_average : null,
      genres: Array.isArray(movie.genres) ? movie.genres.map((g) => g.name) : [],
    };
  } catch (error) {
    throw mapTmdbAxiosError(error, `Failed to fetch TMDB movie details for ID ${tmdbId}`);
  }
}