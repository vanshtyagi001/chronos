import { useCallback, useEffect, useState } from "react";
import { Header, type ActivePage } from "./components/Header";
import { ClockSection } from "./components/ClockSection";
import { ApiOverviewBand } from "./components/ApiOverviewBand";
import { DocumentationView } from "./components/DocumentationView";
import { Footer } from "./components/Footer";
import { usePreferences } from "./hooks/usePreferences";
import { useClockEngine } from "./hooks/useClockEngine";
import { useTheme } from "./hooks/useTheme";

function getPageFromPath(pathname: string): ActivePage {
  const normalized = pathname.replace(/\/+$/, "").toLowerCase() || "/";
  if (normalized === "/docs" || normalized === "/documentation") {
    return "docs";
  }
  return "home";
}

interface AppProps {
  initialPage?: ActivePage;
}

export function App({ initialPage }: AppProps = {}) {
  const [activePage, setActivePage] = useState<ActivePage>(() => {
    if (initialPage) {
      return initialPage;
    }
    return typeof window !== "undefined" ? getPageFromPath(window.location.pathname) : "home";
  });
  const { preferences, setMode, setHour12, setShowSeconds } = usePreferences();
  const { nowMs, syncedWithServer, prefersReducedMotion } = useClockEngine(
    preferences.mode,
    preferences.showSeconds
  );
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const onPopState = () => {
      setActivePage(getPageFromPath(window.location.pathname));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const handleNavigate = useCallback((page: ActivePage, anchor?: string) => {
    const base = page === "docs" ? "/docs" : "/";
    const targetUrl = anchor ? `${base}#${anchor}` : base;
    if (window.location.pathname + window.location.hash !== targetUrl) {
      window.history.pushState({}, "", targetUrl);
    }
    setActivePage(page);

    if (anchor) {
      window.requestAnimationFrame(() => {
        const el = document.getElementById(anchor);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#212121] transition-colors duration-200 dark:bg-[#111115] dark:text-[#f5f5f4]">
      <Header
        activePage={activePage}
        onNavigate={handleNavigate}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <div key={activePage} className="animate-chronos-enter flex-1">
        {activePage === "home" ? (
          <main>
            <ClockSection
              nowMs={nowMs}
              syncedWithServer={syncedWithServer}
              prefersReducedMotion={prefersReducedMotion}
              preferences={preferences}
              onModeChange={setMode}
              onHour12Change={setHour12}
              onShowSecondsChange={setShowSeconds}
            />
            <ApiOverviewBand onOpenDocs={() => handleNavigate("docs")} />
          </main>
        ) : (
          <DocumentationView onBackToClocks={() => handleNavigate("home")} />
        )}
      </div>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}

export default App;
