import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "Unauthorized",
      message: "Missing or malformed Bearer token",
    });
  }

  const token = authHeader.slice(7).trim();

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    req.user = {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
    };
    return next();
  } catch (err) {
    const message =
      err.name === "TokenExpiredError" ? "Token has expired" : "Invalid authentication token";
    return res.status(401).json({
      error: "Unauthorized",
      message,
    });
  }
}