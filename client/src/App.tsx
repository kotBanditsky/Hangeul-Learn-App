import { Switch, Route } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/hooks/use-theme";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Hangul from "@/pages/hangul";
import Words from "@/pages/words";
import Progress from "@/pages/progress";
import Syllables from "@/pages/syllables";
import Grammar from "@/pages/grammar";
import Header from "@/components/layout/header";
import { I18nProvider, detectInitialLocale } from "@/i18n";
import { ProgressProvider } from "@/hooks/use-progress";
import { SettingsProvider } from "@/components/settings-context";
import { AuthProvider } from "@/hooks/use-auth";

function Routes() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/hangul" component={Hangul} />
      <Route path="/words" component={Words} />
      <Route path="/syllables" component={Syllables} />
      <Route path="/grammar" component={Grammar} />
      <Route path="/progress" component={Progress} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const initial = detectInitialLocale();
  return (
    <>
      <I18nProvider initial={initial}>
        <ThemeProvider>
          <TooltipProvider>
            <AuthProvider>
            <ProgressProvider>
              <SettingsProvider>
                <div className="min-h-screen bg-background text-foreground">
                  <Header />
                  <main>
                    <Routes />
                  </main>
                  <Toaster />
                </div>
              </SettingsProvider>
            </ProgressProvider>
            </AuthProvider>
          </TooltipProvider>
        </ThemeProvider>
      </I18nProvider>
    </>
  );
}

export default App;
