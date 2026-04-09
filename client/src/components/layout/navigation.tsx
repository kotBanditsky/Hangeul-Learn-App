import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Home,
  Type,
  Book,
  TrendingUp,
  Blocks,
  BookOpen,
  Menu,
} from "../ui/icons";
import { useI18n } from "@/i18n";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

function buildTabs(prefix: string, t: (k: string) => string) {
  return [
    { id: "home", label: t("nav.home"), icon: Home, path: prefix + "/" },
    {
      id: "hangul",
      label: t("nav.hangul"),
      icon: Type,
      path: prefix + "/hangul",
    },
    { id: "words", label: t("nav.words"), icon: Book, path: prefix + "/words" },
    {
      id: "syllables",
      label: t("nav.syllables"),
      icon: Blocks,
      path: prefix + "/syllables",
    },
    {
      id: "grammar",
      label: t("nav.grammar"),
      icon: BookOpen,
      path: prefix + "/grammar",
    },
    {
      id: "progress",
      label: t("nav.progress"),
      icon: TrendingUp,
      path: prefix + "/progress",
    },
  ];
}

export default function Navigation() {
  const [location, setLocation] = useLocation();
  const { t } = useI18n();
  const tabs = buildTabs("", t);

  const NavButtons = ({ onNavigate }: { onNavigate?: () => void }) => (
    <div className="flex flex-col sm:flex-row flex-wrap gap-2 p-1 bg-muted rounded-lg sm:bg-muted/0 sm:p-0">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = location === tab.path;
        const handleClick = () => {
          setLocation(tab.path);
          onNavigate?.();
        };
        return (
          <Button
            key={tab.id}
            variant={isActive ? "default" : "ghost"}
            size="sm"
            onClick={handleClick}
            className={`${
              isActive ? "nav-tab active" : "nav-tab"
            } justify-start sm:justify-center px-4 py-2 w-full sm:w-auto`}
            data-testid={`button-nav-${tab.id}`}
          >
            <Icon className="w-4 h-4 mr-2" />
            {tab.label}
          </Button>
        );
      })}
    </div>
  );

  return (
    <div className="mb-6">
      {/* Desktop */}
      <div className="hidden sm:block">
        <div className="flex gap-2 p-1 bg-muted rounded-lg">
          <NavButtons />
        </div>
      </div>

      {/* Mobile */}
      <div className="sm:hidden">
        <Sheet>
          <div className="flex items-center justify-between">
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                data-testid="button-mobile-menu"
              >
                <Menu className="w-4 h-4" />
                Меню
              </Button>
            </SheetTrigger>
            {/* Активная вкладка */}
            <div className="text-sm font-medium text-muted-foreground">
              {tabs.find((t) => t.path === location)?.label || ""}
            </div>
          </div>
          <SheetContent side="left" className="w-64">
            <SheetHeader>
              <SheetTitle className="text-left">{t("nav.home")}</SheetTitle>
            </SheetHeader>
            <div className="mt-4">
              <NavButtons
                onNavigate={() => {
                  /* sheet auto closes */
                }}
              />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
