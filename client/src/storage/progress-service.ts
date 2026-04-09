import { db } from "./db";
import { createDefaultUserProgress, mergeUserProgress } from "@shared/merge-utils";
import type { UserProgress } from "@shared/schema";

export async function getProgress(userId = "local-user"): Promise<UserProgress> {
  const existing = await db.progress.get(userId);
  if (existing) return existing;
  const fresh = createDefaultUserProgress(userId);
  await db.progress.put(fresh);
  return fresh;
}

export async function updateProgress(
  patch: Partial<UserProgress>,
  userId = "local-user",
): Promise<UserProgress> {
  const existing = await getProgress(userId);
  const merged = mergeUserProgress(existing, patch);
  await db.progress.put(merged);
  return merged;
}
