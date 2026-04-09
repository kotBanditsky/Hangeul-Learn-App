import Dexie, { type Table } from "dexie";
import type { UserProgress, StudySession } from "@shared/schema";

class HangeulDB extends Dexie {
  progress!: Table<UserProgress, string>;
  sessions!: Table<StudySession, number>;

  constructor() {
    super("hangeul-master");
    this.version(1).stores({
      progress: "userId",
      sessions: "++id, createdAt",
    });
  }
}

export const db = new HangeulDB();

// Migrate old localStorage progress on first open
const LOCAL_STORAGE_KEY = "hangeul_local_progress";

db.on("ready", async () => {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return;

    const existing = await db.progress.get("local-user");
    if (existing) {
      // Already migrated
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      return;
    }

    const parsed = JSON.parse(raw) as UserProgress;
    parsed.userId = "local-user";
    await db.progress.put(parsed);
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  } catch {
    // Silently ignore migration errors
  }
});
