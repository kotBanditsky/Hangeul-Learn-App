import { useSettings } from "@/components/settings-context";
import { useI18n } from "@/i18n";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import React from "react";

interface SettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onOpenChange,
}) => {
  const { t } = useI18n();
  const { learningMode, setLearningMode, showPronunciationHints, setShowPronunciationHints } = useSettings();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("settings.title")}</DialogTitle>
          <DialogDescription>{t("settings.description")}</DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">
                {t("settings.learningMode.title")}
              </p>
              <p className="text-sm text-muted-foreground">
                {t("settings.learningMode.description")}
              </p>
            </div>
            <Switch
              checked={learningMode}
              onCheckedChange={setLearningMode}
              aria-label={t("settings.learningMode.title")}
            />
          </div>
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">
                {t("settings.pronunciationHints.title")}
              </p>
              <p className="text-sm text-muted-foreground">
                {t("settings.pronunciationHints.description")}
              </p>
            </div>
            <Switch
              checked={showPronunciationHints}
              onCheckedChange={setShowPronunciationHints}
              aria-label={t("settings.pronunciationHints.title")}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
