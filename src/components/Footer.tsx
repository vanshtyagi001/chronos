import type { ActivePage } from "./Header";

interface FooterProps {
  onNavigate: (page: ActivePage, anchor?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-transparent bg-[#17171c] text-white dark:border-[#2a2a32]">
      <div className="mx-auto max-w-[1440px] px-4 pt-10 pb-8 sm:px-6 sm:pt-14 sm:pb-10">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start md:gap-10">
          {/* Brand */}
          <div>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("home");
              }}
              className="inline-flex items-center gap-3"
            >
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white p-1">
                <img
                  src="/chronos-logo.png"
                  alt="Chronos logo"
                  width={20}
                  height={20}
                  className="h-full w-full object-contain"
                />
              </span>
              <span className="font-display text-[17px] font-medium tracking-[-0.02em] text-white">
                Chronos
              </span>
            </a>
            <p className="mt-3 text-[14px] text-[#93939f]">
              World Clock &amp; Time API Gateway
            </p>
          </div>

          {/* Clean Two-Column Links */}
          <div className="flex flex-wrap gap-10 sm:gap-20">
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.28px] text-[#93939f]">
                Navigation
              </p>
              <ul className="mt-3.5 space-y-2.5 text-[14px] text-[#eeece7]">
                <li>
                  <a
                    href="/"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate("home", "world-clock");
                    }}
                    className="transition-colors hover:text-white"
                  >
                    World Clock
                  </a>
                </li>
                <li>
                  <a
                    href="/#api-overview"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate("home", "api-overview");
                    }}
                    className="transition-colors hover:text-white"
                  >
                    API
                  </a>
                </li>
                <li>
                  <a
                    href="/docs"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate("docs");
                    }}
                    className="transition-colors hover:text-white"
                  >
                    Documentation
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.28px] text-[#93939f]">
                Gateway
              </p>
              <ul className="mt-3.5 space-y-2.5 text-[14px] text-[#eeece7]">
                <li>
                  <a
                    href="/api/v1/time"
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono-tech text-[13px] transition-colors hover:text-white"
                  >
                    /api/v1/time
                  </a>
                </li>
                <li>
                  <a
                    href="/api/v1/health"
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono-tech text-[13px] transition-colors hover:text-white"
                  >
                    /api/v1/health
                  </a>
                </li>
                <li>
                  <a
                    href="/docs#integration"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate("docs", "integration");
                    }}
                    className="transition-colors hover:text-white"
                  >
                    Integration Guide
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Hairline */}
        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-[12px] text-[#93939f] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Chronos</p>
          <p>Server UTC via Cloudflare Workers</p>
        </div>
      </div>
    </footer>
  );
}
