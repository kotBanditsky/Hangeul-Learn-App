import { db } from "./db";
import type { StudySession } from "@shared/schema";

export async function addSession(
  session: Omit<StudySession, "id">,
): Promise<void> {
  await db.sessions.add(session as StudySession);
}

export async function getSessions(limit = 50): Promise<StudySession[]> {
  return db.sessions.orderBy("createdAt").reverse().limit(limit).toArray();
}
