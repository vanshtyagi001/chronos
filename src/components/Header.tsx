import { useState, type MouseEvent } from "react";
import type { ThemeMode, ThemeToggleOrigin } from "../hooks/useTheme";

export type ActivePage = "home" | "docs";

interface HeaderProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage, anchor?: string) => void;
  theme: ThemeMode;
  onToggleTheme: (origin?: ThemeToggleOrigin) => void;
}

export function Header({ activePage, onNavigate, theme, onToggleTheme }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLinkClick = (page: ActivePage, anchor?: string) => {
    setMenuOpen(false);
    onNavigate(page, anchor);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#e5e7eb] bg-white/95 backdrop-blur-[2px] transition-colors duration-200 dark:border-[#2a2a32] dark:bg-[#111115]/95">
      <div className="mx-auto flex h-[64px] max-w-[1440px] items-center justify-between px-4 sm:h-[72px] sm:px-6">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick("home");
          }}
          className="group flex items-center gap-3 text-left"
          aria-label="Chronos World Clock Home"
        >
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] transition-colors dark:rounded-full dark:bg-white dark:p-1">
            <img
              src="/chronos-logo.png"
              alt="Chronos logo"
              width={28}
              height={28}
              className="h-full w-full object-contain"
            />
          </span>
          <span className="font-display text-[18px] font-medium tracking-[-0.02em] text-[#17171c] dark:text-[#f5f5f4]">
            Chronos
          </span>
        </a>

        <div className="flex items-center gap-3 sm:gap-8">
          {/* Desktop & Tablet Navigation */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-8 sm:flex">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick("home", "world-clock");
              }}
              className={`text-[14px] transition-colors ${
                activePage === "home"
                  ? "font-medium text-[#17171c] underline decoration-[#17171c] underline-offset-[6px] dark:text-[#f5f5f4] dark:decoration-[#f5f5f4]"
                  : "text-[#616161] hover:text-[#17171c] dark:text-[#a1a1aa] dark:hover:text-[#f5f5f4]"
              }`}
            >
              World Clock
            </a>
            <a
              href="/#api-overview"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick("home", "api-overview");
              }}
              className="text-[14px] text-[#616161] transition-colors hover:text-[#17171c] dark:text-[#a1a1aa] dark:hover:text-[#f5f5f4]"
            >
              API
            </a>
            <a
              href="/docs"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick("docs");
              }}
              className={`text-[14px] transition-colors ${
                activePage === "docs"
                  ? "font-medium text-[#17171c] underline decoration-[#17171c] underline-offset-[6px] dark:text-[#f5f5f4] dark:decoration-[#f5f5f4]"
                  : "text-[#616161] hover:text-[#17171c] dark:text-[#a1a1aa] dark:hover:text-[#f5f5f4]"
              }`}
            >
              Documentation
            </a>
          </nav>

          {/* Minimal Theme Toggle with smooth icon morph */}
          <button
            type="button"
            onClick={(e: MouseEvent<HTMLButtonElement>) => {
              const rect = e.currentTarget.getBoundingClientRect();
              onToggleTheme({
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
              });
            }}
            suppressHydrationWarning
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#e5e7eb] text-[#17171c] transition-colors hover:border-[#d9d9dd] sm:h-9 sm:w-9 dark:border-[#2a2a32] dark:text-[#f5f5f4] dark:hover:border-[#3f3f4a]"
          >
            {/* Moon shown in light mode */}
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className="absolute scale-100 rotate-0 opacity-100 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] dark:scale-75 dark:-rotate-45 dark:opacity-0"
            >
              <path
                d="M13.2 10.3A5.5 5.5 0 0 1 5.7 2.8a5.5 5.5 0 1 0 7.5 7.5Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </svg>
            {/* Sun shown in dark mode */}
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className="absolute scale-75 rotate-45 opacity-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] dark:scale-100 dark:rotate-0 dark:opacity-100"
            >
              <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.4" />
              <path
                d="M8 1.5V3M8 13V14.5M1.5 8H3M13 8H14.5M3.4 3.4L4.5 4.5M11.5 11.5L12.6 12.6M12.6 3.4L11.5 4.5M4.5 11.5L3.4 12.6"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </svg>
          </button>

          {/* Mobile Hamburger Button with smooth bar-to-X morph */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 flex-col items-center justify-center gap-[4px] rounded-[8px] border border-[#e5e7eb] text-[#17171c] transition-colors hover:border-[#d9d9dd] sm:hidden dark:border-[#2a2a32] dark:text-[#f5f5f4] dark:hover:border-[#3f3f4a]"
          >
            <span
              aria-hidden="true"
              className={`h-[1.5px] w-4 rounded-full bg-current transition-transform duration-200 ease-out ${
                menuOpen ? "translate-y-[5.5px] rotate-45" : ""
              }`}
            />
            <span
              aria-hidden="true"
              className={`h-[1.5px] w-4 rounded-full bg-current transition-all duration-150 ease-out ${
                menuOpen ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"
              }`}
            />
            <span
              aria-hidden="true"
              className={`h-[1.5px] w-4 rounded-full bg-current transition-transform duration-200 ease-out ${
                menuOpen ? "-translate-y-[5.5px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {/* Smooth Open/Close Mobile Drawer */}
      <div
        id="mobile-nav-drawer"
        aria-hidden={!menuOpen}
        className={`grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] sm:hidden ${
          menuOpen
            ? "grid-rows-[1fr] border-t border-[#e5e7eb] opacity-100 dark:border-[#2a2a32]"
            : "pointer-events-none grid-rows-[0fr] opacity-0"
        }`}
      >
        <nav
          aria-label="Mobile navigation"
          className="overflow-hidden bg-white dark:bg-[#111115]"
        >
          <div className="flex flex-col space-y-1 px-4 py-3">
            <a
              href="/"
              tabIndex={menuOpen ? 0 : -1}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick("home", "world-clock");
              }}
              className={`rounded-[8px] px-3 py-2.5 text-[15px] transition-colors ${
                activePage === "home"
                  ? "bg-[#eeece7]/60 font-medium text-[#17171c] dark:bg-[#17171c] dark:text-[#f5f5f4]"
                  : "text-[#616161] dark:text-[#a1a1aa]"
              }`}
            >
              World Clock
            </a>
            <a
              href="/#api-overview"
              tabIndex={menuOpen ? 0 : -1}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick("home", "api-overview");
              }}
              className="rounded-[8px] px-3 py-2.5 text-[15px] text-[#616161] transition-colors dark:text-[#a1a1aa]"
            >
              API
            </a>
            <a
              href="/docs"
              tabIndex={menuOpen ? 0 : -1}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick("docs");
              }}
              className={`rounded-[8px] px-3 py-2.5 text-[15px] transition-colors ${
                activePage === "docs"
                  ? "bg-[#eeece7]/60 font-medium text-[#17171c] dark:bg-[#17171c] dark:text-[#f5f5f4]"
                  : "text-[#616161] dark:text-[#a1a1aa]"
              }`}
            >
              Documentation
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
