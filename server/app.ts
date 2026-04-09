import express from "express";
import { initMongo } from "./mongo.js";
import { ensureIndexes } from "./storage.js";
import { securityHeaders } from "./middleware.js";
import { createRouter } from "./routes.js";

let initialized = false;

async function ensureMongo() {
  if (initialized) return;
  await initMongo();
  await ensureIndexes();
  initialized = true;
}

const app = express();

// Middleware
app.use(express.json({ limit: "1mb" }));
app.use(securityHeaders);
app.set("trust proxy", 1);

// Lazy MongoDB init on first request
app.use(async (_req, _res, next) => {
  try {
    await ensureMongo();
    next();
  } catch (err) {
    next(err);
  }
});

// API routes
app.use("/api", createRouter());

// Health check
app.get("/health", (_req, res) => {
  res.json({ ok: true, ts: Date.now() });
});

export default app;
