import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../prisma/db.js";
import { env } from "../config/env.js";
import { AppError } from "../middleware/error.middleware.js";

function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
    },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    const existing = await db.orm.public.User.findFirst({
      where: { email },
    });

    if (existing) {
      throw new AppError(409, "An account with this email already exists", "EmailTaken");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await db.orm.public.User.create({
      data: {
        name,
        email,
        passwordHash,
      },
    });

    const token = signToken(user);

    return res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await db.orm.public.User.findFirst({
      where: { email },
    });

    if (!user) {
      throw new AppError(401, "Invalid email or password", "InvalidCredentials");
    }

    const passwordValid = await bcrypt.compare(password, user.passwordHash);
    if (!passwordValid) {
      throw new AppError(401, "Invalid email or password", "InvalidCredentials");
    }

    const token = signToken(user);

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await db.orm.public.User.findUnique({
      where: { id: req.user.id },
    });

    if (!user) {
      throw new AppError(404, "User not found", "UserNotFound");
    }

    return res.status(200).json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    return next(error);
  }
}