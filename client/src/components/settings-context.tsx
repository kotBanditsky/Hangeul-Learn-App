import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type TranscriptionPolicy = "always" | "incorrect";

interface SettingsContextValue {
  learningMode: boolean;
  setLearningMode: (value: boolean) => void;
  transcriptionPolicy: TranscriptionPolicy;
  showPronunciationHints: boolean;
  setShowPronunciationHints: (value: boolean) => void;
}

const STORAGE_KEY = "hm-settings";

const SettingsContext = createContext<SettingsContextValue | null>(null);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [learningMode, setLearningModeState] = useState(true);
  const [showPronunciationHints, setShowPronunciationHintsState] =
    useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (typeof parsed.learningMode === "boolean") {
        setLearningModeState(parsed.learningMode);
      }
      if (typeof parsed.showPronunciationHints === "boolean") {
        setShowPronunciationHintsState(parsed.showPronunciationHints);
      }
    } catch {
      // ignore malformed localStorage data
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const snapshot = JSON.stringify({ learningMode, showPronunciationHints });
      window.localStorage.setItem(STORAGE_KEY, snapshot);
    } catch {
      // ignore storage write errors (private mode, etc.)
    }
  }, [learningMode, showPronunciationHints]);

  const setLearningMode = useCallback((value: boolean) => {
    setLearningModeState(value);
  }, []);

  const setShowPronunciationHints = useCallback((value: boolean) => {
    setShowPronunciationHintsState(value);
  }, []);

  const value: SettingsContextValue = {
    learningMode,
    setLearningMode,
    transcriptionPolicy: "incorrect",
    showPronunciationHints,
    setShowPronunciationHints,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside SettingsProvider");
  return ctx;
}
