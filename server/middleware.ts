import type { Request, Response, NextFunction } from "express";
import { verifySessionToken } from "./auth.js";

const SESSION_SECRET = process.env.SESSION_SECRET;
if (!SESSION_SECRET) throw new Error("SESSION_SECRET environment variable is required");

// --- Parse cookies ---

function parseCookies(header: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!header) return cookies;
  for (const pair of header.split(";")) {
    const [key, ...rest] = pair.trim().split("=");
    if (key) cookies[key] = decodeURIComponent(rest.join("="));
  }
  return cookies;
}

// --- Auth middleware ---

export interface AuthenticatedRequest extends Request {
  userId?: string;
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  // Try cookie first
  const cookies = parseCookies(req.headers.cookie);
  let token = cookies.sid;

  // Fallback to Authorization header
  if (!token) {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.slice(7);
    }
  }

  const session = verifySessionToken(token, SESSION_SECRET);
  if (!session) {
    res.status(401).json({ error: "unauthorized" });
    return;
  }

  req.userId = session.userId;
  next();
}

// --- Security headers ---

export function securityHeaders(
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
}

// --- Simple in-memory rate limiter ---

const rateLimitStores = new Map<string, Map<string, number[]>>();

export function rateLimit(
  name: string,
  windowMs: number,
  maxRequests: number,
) {
  if (!rateLimitStores.has(name)) {
    rateLimitStores.set(name, new Map());
  }
  const store = rateLimitStores.get(name)!;

  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();
    const windowStart = now - windowMs;

    let timestamps = store.get(ip) || [];
    timestamps = timestamps.filter((t) => t > windowStart);

    if (timestamps.length >= maxRequests) {
      res.status(429).json({ error: "too_many_requests" });
      return;
    }

    timestamps.push(now);
    store.set(ip, timestamps);
    next();
  };
}
