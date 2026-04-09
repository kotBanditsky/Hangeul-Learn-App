import { ObjectId, type Db } from "mongodb";
import { getDb } from "./mongo.js";
import type { UserProgress, StudySession } from "../shared/schema.js";

export interface UserDoc {
  _id?: ObjectId;
  seedHash: string;
  username: string;
  displayName: string;
  role: "user" | "admin";
  createdAt: Date;
  lastLoginAt: Date;
}

// --- Index creation ---

export async function ensureIndexes(): Promise<void> {
  const db = getDb();
  await db.collection("users").createIndex({ seedHash: 1 }, { unique: true });
  await db.collection("users").createIndex({ username: 1 }, { unique: true });
  await db.collection("progress").createIndex({ userId: 1 }, { unique: true });
  await db.collection("sessions").createIndex({ userId: 1, ts: -1 });
  console.log("[storage] indexes ensured");
}

// --- Users ---

export async function findUserBySeedHash(seedHash: string): Promise<UserDoc | null> {
  return getDb().collection<UserDoc>("users").findOne({ seedHash });
}

export async function findUserById(id: string): Promise<UserDoc | null> {
  return getDb().collection<UserDoc>("users").findOne({ _id: new ObjectId(id) });
}

export async function createUser(user: Omit<UserDoc, "_id">): Promise<string> {
  const result = await getDb().collection<UserDoc>("users").insertOne(user as UserDoc);
  return result.insertedId.toString();
}

export async function updateLastLogin(userId: string): Promise<void> {
  await getDb()
    .collection("users")
    .updateOne({ _id: new ObjectId(userId) }, { $set: { lastLoginAt: new Date() } });
}

// --- Progress ---

export async function getProgressByUserId(userId: string): Promise<UserProgress | null> {
  const doc = await getDb().collection("progress").findOne({ userId });
  if (!doc) return null;
  return doc.data as UserProgress;
}

export async function upsertProgress(userId: string, data: UserProgress): Promise<void> {
  await getDb()
    .collection("progress")
    .updateOne(
      { userId },
      { $set: { userId, data, updatedAt: new Date() } },
      { upsert: true },
    );
}

// --- Sessions ---

export async function addStudySession(
  userId: string,
  session: Omit<StudySession, "id">,
): Promise<string> {
  const result = await getDb().collection("sessions").insertOne({
    userId,
    ts: new Date(),
    meta: {
      type: session.type,
      score: session.score,
      correctAnswers: session.correctAnswers,
      totalQuestions: session.totalQuestions,
      duration: session.duration,
    },
    createdAt: session.createdAt,
  });
  return result.insertedId.toString();
}

export async function getStudySessions(
  userId: string,
  limit = 50,
): Promise<StudySession[]> {
  const docs = await getDb()
    .collection("sessions")
    .find({ userId })
    .sort({ ts: -1 })
    .limit(limit)
    .toArray();

  return docs.map((doc) => ({
    id: doc._id.toString(),
    userId,
    type: doc.meta?.type ?? "unknown",
    score: doc.meta?.score ?? 0,
    correctAnswers: doc.meta?.correctAnswers ?? 0,
    totalQuestions: doc.meta?.totalQuestions ?? 0,
    duration: doc.meta?.duration ?? null,
    createdAt: doc.createdAt ?? doc.ts,
  }));
}
