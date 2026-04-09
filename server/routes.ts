import { Router } from "express";
import type { Response } from "express";
import {
  hashSeed,
  generateSeedPhrase,
  generateUniqueUsername,
  createSessionToken,
} from "./auth.js";
import {
  findUserBySeedHash,
  findUserById,
  createUser,
  updateLastLogin,
  getProgressByUserId,
  upsertProgress,
  addStudySession,
  getStudySessions,
} from "./storage.js";
import {
  requireAuth,
  rateLimit,
  type AuthenticatedRequest,
} from "./middleware.js";
import { mergeUserProgress, createDefaultUserProgress } from "../shared/merge-utils.js";

const SESSION_SECRET = process.env.SESSION_SECRET;
if (!SESSION_SECRET) throw new Error("SESSION_SECRET environment variable is required");
const IS_PROD = process.env.NODE_ENV === "production";
const COOKIE_MAX_AGE = 24 * 60 * 60 * 1000; // 24h

function setSessionCookie(res: Response, token: string): void {
  res.cookie("sid", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: IS_PROD,
    maxAge: COOKIE_MAX_AGE,
    path: "/",
  });
}

export function createRouter(): Router {
  const router = Router();

  // ====== AUTH ======

  // Register
  router.post(
    "/auth/register",
    rateLimit("register", 60_000, 5),
    async (_req, res) => {
      try {
        const seed = generateSeedPhrase();
        const seedHash = hashSeed(seed);

        // Check collision
        const existing = await findUserBySeedHash(seedHash);
        if (existing) {
          res.status(409).json({ error: "collision" });
          return;
        }

        const displayName = await generateUniqueUsername();
        const userId = await createUser({
          seedHash,
          username: displayName.toLowerCase(),
          displayName,
          role: "user",
          createdAt: new Date(),
          lastLoginAt: new Date(),
        });

        const token = createSessionToken(userId, SESSION_SECRET);
        setSessionCookie(res, token);

        res.json({
          ok: true,
          seed,
          username: displayName,
          userId,
          token,
        });
      } catch (err) {
        console.error("[auth/register]", err);
        res.status(500).json({ error: "internal" });
      }
    },
  );

  // Login
  router.post(
    "/auth/login",
    rateLimit("login", 5 * 60_000, 20),
    async (req, res) => {
      try {
        const { seed } = req.body;
        if (!seed || typeof seed !== "string") {
          res.status(400).json({ error: "seed_required" });
          return;
        }

        const seedHash = hashSeed(seed);
        const user = await findUserBySeedHash(seedHash);
        if (!user) {
          res.status(401).json({ error: "invalid_seed" });
          return;
        }

        const userId = user._id!.toString();
        await updateLastLogin(userId);

        const token = createSessionToken(userId, SESSION_SECRET);
        setSessionCookie(res, token);

        res.json({
          ok: true,
          username: user.displayName,
          userId,
          token,
        });
      } catch (err) {
        console.error("[auth/login]", err);
        res.status(500).json({ error: "internal" });
      }
    },
  );

  // Logout
  router.post("/auth/logout", (_req, res) => {
    res.clearCookie("sid", { path: "/" });
    res.json({ ok: true });
  });

  // Me
  router.get("/auth/me", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const user = await findUserById(req.userId!);
      if (!user) {
        res.status(404).json({ error: "user_not_found" });
        return;
      }
      res.json({
        userId: user._id!.toString(),
        username: user.displayName,
        role: user.role,
      });
    } catch (err) {
      console.error("[auth/me]", err);
      res.status(500).json({ error: "internal" });
    }
  });

  // ====== PROGRESS ======

  router.get("/progress", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const progress = await getProgressByUserId(req.userId!);
      res.json(progress || createDefaultUserProgress(req.userId!));
    } catch (err) {
      console.error("[progress/get]", err);
      res.status(500).json({ error: "internal" });
    }
  });

  router.patch(
    "/progress",
    requireAuth,
    rateLimit("progress", 60_000, 30),
    async (req: AuthenticatedRequest, res) => {
      try {
        const incoming = req.body;
        if (!incoming || typeof incoming !== "object") {
          res.status(400).json({ error: "invalid_body" });
          return;
        }

        const existing = await getProgressByUserId(req.userId!);
        const merged = mergeUserProgress(existing, {
          ...incoming,
          userId: req.userId!,
        });

        await upsertProgress(req.userId!, merged);
        res.json(merged);
      } catch (err) {
        console.error("[progress/patch]", err);
        res.status(500).json({ error: "internal" });
      }
    },
  );

  // ====== SESSIONS ======

  router.post(
    "/sessions",
    requireAuth,
    rateLimit("sessions", 60_000, 20),
    async (req: AuthenticatedRequest, res) => {
      try {
        const session = req.body;
        if (!session || !session.type) {
          res.status(400).json({ error: "invalid_session" });
          return;
        }

        const sessionId = await addStudySession(req.userId!, {
          userId: req.userId!,
          type: session.type,
          score: session.score ?? 0,
          correctAnswers: session.correctAnswers ?? 0,
          totalQuestions: session.totalQuestions ?? 0,
          duration: session.duration ?? null,
          createdAt: session.createdAt ? new Date(session.createdAt) : new Date(),
        });

        res.json({ ok: true, sessionId });
      } catch (err) {
        console.error("[sessions/post]", err);
        res.status(500).json({ error: "internal" });
      }
    },
  );

  router.get("/sessions", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const limit = Math.min(Number(req.query.limit) || 50, 200);
      const sessions = await getStudySessions(req.userId!, limit);
      res.json(sessions);
    } catch (err) {
      console.error("[sessions/get]", err);
      res.status(500).json({ error: "internal" });
    }
  });

  return router;
}
