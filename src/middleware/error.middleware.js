import { env } from "../config/env.js";

export class AppError extends Error {
  constructor(statusCode, message, code = "AppError", details = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: "NotFound",
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.code,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err?.code === "23505" || err?.meta?.code === "23505") {
    return res.status(409).json({
      error: "Conflict",
      message: "A record with that unique value already exists",
    });
  }

  console.error("Unhandled error:", err);

  return res.status(500).json({
    error: "InternalServerError",
    message: env.NODE_ENV === "production" ? "An unexpected error occurred" : err.message,
  });
}