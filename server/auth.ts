import { createHash, createHmac, randomInt } from "crypto";
import { generateMnemonic } from "bip39";
import { getDb } from "./mongo.js";

// --- Seed hashing ---

export function hashSeed(seed: string): string {
  return createHash("sha256").update(seed.trim().toLowerCase()).digest("hex");
}

// --- Session tokens (HMAC-signed) ---

export function createSessionToken(userId: string, secret: string): string {
  const sig = createHmac("sha256", secret).update(userId).digest("base64url");
  return `${userId}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined,
  secret: string,
): { userId: string } | null {
  if (!token) return null;
  const dot = token.indexOf(".");
  if (dot === -1) return null;

  const userId = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = createHmac("sha256", secret)
    .update(userId)
    .digest("base64url");

  if (sig !== expected) return null;
  return { userId };
}

// --- Username generation ---

const ADJECTIVES = [
  "Swift", "Bright", "Calm", "Bold", "Clever", "Eager", "Gentle", "Happy",
  "Keen", "Lucky", "Noble", "Quick", "Sharp", "Warm", "Wise", "Brave",
  "Cool", "Fair", "Grand", "Kind", "Pure", "True", "Vivid", "Wild",
];

const NOUNS = [
  "Fox", "Wolf", "Bear", "Hawk", "Tiger", "Lion", "Eagle", "Panda",
  "Crane", "Dolphin", "Falcon", "Heron", "Lynx", "Otter", "Raven", "Owl",
  "Deer", "Seal", "Swan", "Whale", "Hare", "Wren", "Jay", "Elk",
];

export async function generateUniqueUsername(maxRetries = 20): Promise<string> {
  const db = getDb();
  const users = db.collection("users");

  for (let i = 0; i < maxRetries; i++) {
    const adj = ADJECTIVES[randomInt(ADJECTIVES.length)];
    const noun = NOUNS[randomInt(NOUNS.length)];
    const num = randomInt(10, 99);
    const username = `${adj}${noun}${num}`;

    const exists = await users.findOne({ username: username.toLowerCase() });
    if (!exists) return username;
  }

  // Fallback: use timestamp
  return `User${Date.now().toString(36)}`;
}

// --- BIP39 mnemonic ---

export function generateSeedPhrase(): string {
  return generateMnemonic();
}
