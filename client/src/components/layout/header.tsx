import { useTheme } from "@/hooks/use-theme";
import { Button } from "@/components/ui/button";
import {
  Moon,
  Sun,
  Languages,
  Settings,
  User,
  LogOut,
} from "../ui/icons";
import { useState } from "react";
import { useI18n } from "@/i18n";
import { SettingsModal } from "@/components/settings-modal";
import { AuthModal } from "@/components/auth-modal";
import { useAuth } from "@/hooks/use-auth";

export default function Header() {
  const { theme, setTheme } = useTheme();
  const [openSettings, setOpenSettings] = useState(false);
  const [openAuth, setOpenAuth] = useState(false);
  const { locale, setLocale, t } = useI18n();
  const { user, isAuthenticated, logout } = useAuth();

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <header className="bg-card border-b border-border shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="korean-text text-primary-foreground text-lg font-bold">
                한
              </span>
            </div>
            <h1 className="text-xl font-bold text-foreground">
              {t("appName")}
            </h1>
          </div>
          <div className="flex items-center space-x-1">
            {/* Auth */}
            {isAuthenticated ? (
              <div className="flex items-center space-x-1">
                <span className="text-sm text-muted-foreground hidden sm:inline">
                  {user?.username}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => logout()}
                  title={t("auth.logout")}
                >
                  <LogOut className="h-4 w-4" />
                  <span className="sr-only">{t("auth.logout")}</span>
                </Button>
              </div>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setOpenAuth(true)}
                title={t("auth.login")}
              >
                <User className="h-4 w-4" />
                <span className="sr-only">{t("auth.login")}</span>
              </Button>
            )}
            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              data-testid="button-theme-toggle"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
              <span className="sr-only">Toggle theme</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setOpenSettings(true)}
              title={t("settings.buttonTitle")}
              data-testid="button-open-settings"
            >
              <Settings className="h-4 w-4" />
              <span className="sr-only">{t("settings.buttonSr")}</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                const next = locale === "ru" ? "en" : "ru";
                setLocale(next as any);
              }}
              title={t("lang.switch")}
            >
              <Languages className="h-4 w-4" />
              <span className="sr-only">Language</span>
            </Button>
          </div>
        </div>
      </div>
      <SettingsModal open={openSettings} onOpenChange={setOpenSettings} />
      <AuthModal open={openAuth} onOpenChange={setOpenAuth} />
    </header>
  );
}
