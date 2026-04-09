import React, {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useState,
} from "react";
import type { UserProgress, StudySession } from "@shared/schema";
import {
  getProgress,
  updateProgress as dbUpdateProgress,
} from "@/storage/progress-service";
import {
  addSession as dbAddSession,
  getSessions as dbGetSessions,
} from "@/storage/session-service";
import { useAuth } from "@/hooks/use-auth";
import { apiGet, apiPatch, apiPost } from "@/lib/api-client";
import { mergeUserProgress } from "@shared/merge-utils";

interface ProgressContextValue {
  progress: UserProgress | null;
  sessions: StudySession[];
  isLoaded: boolean;
  updateProgress: (patch: Partial<UserProgress>) => void;
  addSession: (session: Omit<StudySession, "id">) => Promise<void>;
  refreshSessions: () => Promise<void>;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const userId = isAuthenticated && user ? user.userId : "local-user";

  // Load progress when auth state resolves
  useEffect(() => {
    if (authLoading) return;

    let cancelled = false;

    async function load() {
      // Always load local first
      const localProgress = await getProgress(userId);

      if (isAuthenticated) {
        // Try to fetch server progress and merge
        try {
          const serverProgress = await apiGet<UserProgress>("/api/progress");
          const merged = mergeUserProgress(serverProgress, localProgress);
          if (!cancelled) {
            setProgress(merged);
            // Persist merged data locally
            dbUpdateProgress(merged, userId);
          }
        } catch {
          // Server unavailable — use local
          if (!cancelled) setProgress(localProgress);
        }
      } else {
        if (!cancelled) setProgress(localProgress);
      }

      if (!cancelled) setIsLoaded(true);
    }

    setIsLoaded(false);
    load();

    return () => { cancelled = true; };
  }, [userId, isAuthenticated, authLoading]);

  const updateProgress = useCallback(
    (patch: Partial<UserProgress>) => {
      // Optimistic update
      setProgress((prev) => {
        const merged = { ...(prev || ({} as any)), ...patch } as UserProgress;
        // Persist locally — fire-and-forget
        dbUpdateProgress(patch, userId);
        return merged;
      });

      // Sync to server if authenticated
      if (isAuthenticated) {
        apiPatch("/api/progress", patch).catch(() => {
          // Silently fail — data is safe in IndexedDB
        });
      }
    },
    [userId, isAuthenticated],
  );

  const addSession = useCallback(
    async (session: Omit<StudySession, "id">) => {
      await dbAddSession(session);
      const updated = await dbGetSessions(50);
      setSessions(updated);

      // Sync to server if authenticated
      if (isAuthenticated) {
        apiPost("/api/sessions", session).catch(() => {});
      }
    },
    [isAuthenticated],
  );

  const refreshSessions = useCallback(async () => {
    const data = await dbGetSessions(50);
    setSessions(data);
  }, []);

  const value: ProgressContextValue = {
    progress,
    sessions,
    isLoaded,
    updateProgress,
    addSession,
    refreshSessions,
  };

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
};

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx)
    throw new Error("useProgress must be used within <ProgressProvider>");
  return ctx;
}

export default useProgress;
