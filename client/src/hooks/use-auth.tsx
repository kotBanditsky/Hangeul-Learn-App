import React, {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useState,
} from "react";
import { apiGet, apiPost, apiPatch, storeToken } from "@/lib/api-client";
import { db } from "@/storage/db";
import type { UserProgress } from "@shared/schema";
import { mergeUserProgress } from "@shared/merge-utils";

interface AuthUser {
  userId: string;
  username: string;
  role?: string;
}

interface RegisterResult {
  seed: string;
  username: string;
  userId: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  register: () => Promise<RegisterResult>;
  login: (seed: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function migrateLocalData(userId: string): Promise<void> {
  try {
    const localProgress = await db.progress.get("local-user");
    if (!localProgress || localProgress.totalScore === 0) return;

    // Fetch server progress
    let serverProgress: UserProgress | null = null;
    try {
      serverProgress = await apiGet<UserProgress>("/api/progress");
    } catch {
      // Server might not have data
    }

    if (!serverProgress || serverProgress.totalScore === 0) {
      // Server has no data — push local data up
      await apiPatch("/api/progress", { ...localProgress, userId });
    } else {
      // Both have data — merge
      const merged = mergeUserProgress(serverProgress, localProgress);
      await apiPatch("/api/progress", { ...merged, userId });
    }

    // Migrate sessions
    const localSessions = await db.sessions.toArray();
    for (const session of localSessions) {
      try {
        await apiPost("/api/sessions", {
          type: session.type,
          score: session.score,
          correctAnswers: session.correctAnswers,
          totalQuestions: session.totalQuestions,
          duration: session.duration,
          createdAt: session.createdAt,
        });
      } catch {
        // Skip failed session uploads
      }
    }
  } catch {
    // Migration is best-effort
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check existing session on mount
  useEffect(() => {
    apiGet<AuthUser>("/api/auth/me")
      .then((data) => setUser(data))
      .catch(() => setUser(null))
      .finally(() => setIsLoading(false));
  }, []);

  const register = useCallback(async (): Promise<RegisterResult> => {
    const data = await apiPost<{
      ok: boolean;
      seed: string;
      username: string;
      userId: string;
      token: string;
    }>("/api/auth/register");

    storeToken(data.token);
    setUser({ userId: data.userId, username: data.username });

    // Migrate local data in background
    migrateLocalData(data.userId);

    return { seed: data.seed, username: data.username, userId: data.userId };
  }, []);

  const login = useCallback(async (seed: string): Promise<void> => {
    const data = await apiPost<{
      ok: boolean;
      username: string;
      userId: string;
      token: string;
    }>("/api/auth/login", { seed });

    storeToken(data.token);
    setUser({ userId: data.userId, username: data.username });

    // Migrate local data in background
    migrateLocalData(data.userId);
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    await apiPost("/api/auth/logout");
    storeToken(null);
    setUser(null);
  }, []);

  const value: AuthContextValue = {
    user,
    isLoading,
    isAuthenticated: !!user,
    register,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
