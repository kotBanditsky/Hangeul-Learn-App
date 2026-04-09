import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useI18n } from "@/i18n";
import { ApiError } from "@/lib/api-client";

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type View = "choose" | "register-result" | "login";

export function AuthModal({ open, onOpenChange }: AuthModalProps) {
  const { register, login } = useAuth();
  const { t } = useI18n();
  const [view, setView] = useState<View>("choose");
  const [seedPhrase, setSeedPhrase] = useState("");
  const [generatedSeed, setGeneratedSeed] = useState("");
  const [generatedUsername, setGeneratedUsername] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const reset = () => {
    setView("choose");
    setSeedPhrase("");
    setGeneratedSeed("");
    setGeneratedUsername("");
    setSaved(false);
    setError("");
    setLoading(false);
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) reset();
    onOpenChange(next);
  };

  const handleRegister = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await register();
      setGeneratedSeed(result.seed);
      setGeneratedUsername(result.username);
      setView("register-result");
    } catch (err) {
      setError(t("auth.error"));
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    setLoading(true);
    setError("");
    try {
      await login(seedPhrase.trim());
      handleOpenChange(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError(t("auth.invalidSeed"));
      } else {
        setError(t("auth.error"));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFinishRegistration = () => {
    handleOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {view === "choose" && t("auth.title")}
            {view === "register-result" && t("auth.registerSuccess")}
            {view === "login" && t("auth.login")}
          </DialogTitle>
        </DialogHeader>

        {/* Choose view */}
        {view === "choose" && (
          <div className="flex flex-col gap-4 py-2">
            <p className="text-sm text-muted-foreground">
              {t("auth.description")}
            </p>
            <Button onClick={handleRegister} disabled={loading}>
              {loading ? t("auth.loading") : t("auth.register")}
            </Button>
            <Button variant="outline" onClick={() => setView("login")}>
              {t("auth.login")}
            </Button>
            {error && (
              <p className="text-sm text-destructive text-center">{error}</p>
            )}
          </div>
        )}

        {/* Register result */}
        {view === "register-result" && (
          <div className="flex flex-col gap-4 py-2">
            <p className="text-sm font-medium">
              {t("auth.username")}: <span className="text-primary">{generatedUsername}</span>
            </p>
            <div className="rounded-lg bg-muted p-4">
              <p className="text-sm font-medium mb-2">{t("auth.seedPhrase")}:</p>
              <p className="text-sm font-mono break-all select-all leading-relaxed">
                {generatedSeed}
              </p>
            </div>
            <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-3">
              <p className="text-sm text-destructive font-medium">
                {t("auth.seedWarning")}
              </p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={saved}
                onChange={(e) => setSaved(e.target.checked)}
                className="rounded"
              />
              <span className="text-sm">{t("auth.savedCheckbox")}</span>
            </label>
            <Button onClick={handleFinishRegistration} disabled={!saved}>
              {t("auth.continue")}
            </Button>
          </div>
        )}

        {/* Login view */}
        {view === "login" && (
          <div className="flex flex-col gap-4 py-2">
            <p className="text-sm text-muted-foreground">
              {t("auth.enterSeed")}
            </p>
            <textarea
              value={seedPhrase}
              onChange={(e) => setSeedPhrase(e.target.value)}
              placeholder={t("auth.seedPlaceholder")}
              rows={3}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <Button
              onClick={handleLogin}
              disabled={loading || !seedPhrase.trim()}
            >
              {loading ? t("auth.loading") : t("auth.login")}
            </Button>
            <Button variant="ghost" onClick={() => setView("choose")}>
              {t("auth.back")}
            </Button>
            {error && (
              <p className="text-sm text-destructive text-center">{error}</p>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
