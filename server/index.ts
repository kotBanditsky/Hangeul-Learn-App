import compression from "compression";
import path from "path";
import { fileURLToPath } from "url";
import { closeMongo } from "./mongo.js";
import app from "./app.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === "production";

// Compression only for standalone server (Vercel handles this itself)
app.use(compression());

// In production, serve static files and SPA fallback
if (IS_PROD) {
  const publicDir = path.join(__dirname, "public");
  app.use((await import("express")).default.static(publicDir, { maxAge: "1y", immutable: true }));

  app.get("*", (_req, res) => {
    res.sendFile(path.join(publicDir, "index.html"));
  });
}

const server = app.listen(PORT, () => {
  console.log(`[server] listening on port ${PORT} (${IS_PROD ? "production" : "development"})`);
});

// Graceful shutdown
const shutdown = async (signal: string) => {
  console.log(`[server] ${signal} received, shutting down...`);
  server.close();
  await closeMongo();
  process.exit(0);
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
