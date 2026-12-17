import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  buildDocsMarkdown,
  DEFAULT_CHRONOS_BASE_URL,
} from "@shared/docsMarkdown";

interface DocumentationViewProps {
  onBackToClocks: () => void;
}

const DOC_SECTIONS = [
  { id: "ep-time", label: "GET /time", fullLabel: "GET /api/v1/time", group: "endpoints" },
  { id: "ep-timezone", label: "GET /timezone", fullLabel: "GET /api/v1/timezone", group: "endpoints" },
  { id: "ep-location", label: "GET /location", fullLabel: "GET /api/v1/location", group: "endpoints" },
  { id: "ep-health", label: "GET /health", fullLabel: "GET /api/v1/health", group: "endpoints" },
  { id: "usage-notes", label: "Security Notes", fullLabel: "Security & Accuracy", group: "guides" },
  { id: "integration", label: "Integration", fullLabel: "Client Integration", group: "guides" },
] as const;

type IntegrationLang = "js" | "python" | "java" | "go" | "csharp" | "curl";

const INTEGRATION_EXAMPLES: Record<
  IntegrationLang,
  { label: string; code: string }
> = {
  js: {
    label: "JavaScript",
    code: `// Fetch authoritative UTC time to check subscription expiry
const res = await fetch("https://chronos.cocsher127.workers.dev/api/v1/time", {
  cache: "no-store",
});
if (!res.ok) throw new Error(\`HTTP \${res.status}\`);

const { timestamp: serverUtcMs } = await res.json();
const expiresAtMs = Date.parse("2026-12-31T23:59:59.000Z");
const isActive = serverUtcMs < expiresAtMs;`,
  },
  python: {
    label: "Python",
    code: `import json
import urllib.request
from datetime import datetime, timezone

with urllib.request.urlopen("https://chronos.cocsher127.workers.dev/api/v1/time", timeout=5) as res:
    data = json.loads(res.read().decode("utf-8"))

server_utc = datetime.fromisoformat(data["iso"].replace("Z", "+00:00"))
expires_at = datetime(2026, 12, 31, 23, 59, 59, tzinfo=timezone.utc)
is_active = server_utc < expires_at`,
  },
  java: {
    label: "Java 17+",
    code: `import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Instant;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class TimeSyncClient {
  private static final String URL = "https://chronos.cocsher127.workers.dev/api/v1/time";
  private static final Pattern ISO = Pattern.compile("\\"iso\\":\\"([^\\"]+)\\"");

  public static Instant fetchUtc() throws Exception {
    HttpRequest req = HttpRequest.newBuilder().uri(URI.create(URL)).GET().build();
    HttpResponse<String> res = HttpClient.newHttpClient()
        .send(req, HttpResponse.BodyHandlers.ofString());
    if (res.statusCode() != 200) throw new IllegalStateException("HTTP " + res.statusCode());
    Matcher m = ISO.matcher(res.body());
    if (!m.find()) throw new IllegalStateException("Missing iso field");
    return Instant.parse(m.group(1));
  }

  public static boolean isSubscriptionActive(Instant expiresAtUtc) throws Exception {
    return fetchUtc().isBefore(expiresAtUtc);
  }
}`,
  },
  go: {
    label: "Go",
    code: `package main

import (
	"encoding/json"
	"net/http"
	"time"
)

type timeResp struct {
	ISO string \`json:"iso"\`
}

func isSubscriptionActive(expiresAt time.Time) (bool, error) {
	resp, err := http.Get("https://chronos.cocsher127.workers.dev/api/v1/time")
	if err != nil {
		return false, err
	}
	defer resp.Body.Close()

	var payload timeResp
	if err := json.NewDecoder(resp.Body).Decode(&payload); err != nil {
		return false, err
	}
	serverNow, err := time.Parse(time.RFC3339Nano, payload.ISO)
	if err != nil {
		return false, err
	}
	return serverNow.Before(expiresAt), nil
}`,
  },
  csharp: {
    label: "C#",
    code: `using System.Net.Http.Json;

record TimePayload(long timestamp, string iso);

using var http = new HttpClient();
var data = await http.GetFromJsonAsync<TimePayload>(
    "https://chronos.cocsher127.workers.dev/api/v1/time");

var serverNow = DateTimeOffset.FromUnixTimeMilliseconds(data!.timestamp);
var expiresAt = DateTimeOffset.Parse("2026-12-31T23:59:59Z");
bool isActive = serverNow < expiresAt;`,
  },
  curl: {
    label: "cURL",
    code: `curl -sS -H "Accept: application/json" \\
  "https://chronos.cocsher127.workers.dev/api/v1/time"`,
  },
};

export function DocumentationView({ onBackToClocks }: DocumentationViewProps) {
  const [lang, setLang] = useState<IntegrationLang>("js");
  const [copied, setCopied] = useState(false);
  const [copiedAi, setCopiedAi] = useState(false);
  const [copiedBaseUrl, setCopiedBaseUrl] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>("ep-time");
  const tabListRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Partial<Record<IntegrationLang, HTMLButtonElement | null>>>({});
  const [pillStyle, setPillStyle] = useState({ left: 4, top: 4, width: 0, height: 0, ready: false });

  const updatePill = useCallback(() => {
    const activeBtn = tabRefs.current[lang];
    if (!activeBtn) {
      return;
    }
    setPillStyle({
      left: activeBtn.offsetLeft,
      top: activeBtn.offsetTop,
      width: activeBtn.offsetWidth,
      height: activeBtn.offsetHeight,
      ready: true,
    });
  }, [lang]);

  useLayoutEffect(() => {
    updatePill();
  }, [updatePill]);

  useEffect(() => {
    const container = tabListRef.current;
    if (!container || typeof ResizeObserver === "undefined") {
      return;
    }
    const ro = new ResizeObserver(() => updatePill());
    ro.observe(container);
    return () => ro.disconnect();
  }, [updatePill]);

  useEffect(() => {
    const elements = DOC_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (elements.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveSectionId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-20% 0px -60% 0px",
        threshold: 0,
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    const handleScrollBottom = () => {
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        setActiveSectionId(DOC_SECTIONS[DOC_SECTIONS.length - 1].id);
      }
    };
    window.addEventListener("scroll", handleScrollBottom, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScrollBottom);
    };
  }, []);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const getOrigin = () =>
    typeof window !== "undefined" ? window.location.origin : DEFAULT_CHRONOS_BASE_URL;

  const handleCopyForAi = async () => {
    try {
      await navigator.clipboard.writeText(buildDocsMarkdown(getOrigin()));
      setCopiedAi(true);
      window.setTimeout(() => setCopiedAi(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleCopyBaseUrl = async () => {
    try {
      await navigator.clipboard.writeText(DEFAULT_CHRONOS_BASE_URL);
      setCopiedBaseUrl(true);
      window.setTimeout(() => setCopiedBaseUrl(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleDownloadMarkdown = () => {
    const markdown = buildDocsMarkdown(getOrigin());
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "chronos-api-docs.md";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <main className="mx-auto max-w-[1440px] px-4 pt-6 pb-16 sm:px-6 sm:pt-14 sm:pb-24">
      <div className="border-b border-[#e5e7eb] pb-6 sm:pb-10 dark:border-[#2a2a32]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToClocks}
            className="text-[14px] text-[#1863dc] underline underline-offset-4 hover:text-[#17171c] dark:text-[#60a5fa] dark:hover:text-[#f5f5f4]"
          >
            ← Back to World Clock
          </button>

          <div className="font-mono-tech flex items-center gap-3 text-[12px] text-[#75758a] dark:text-[#a1a1aa]">
            <a
              href="/docs.md"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-[#d9d9dd] underline-offset-4 hover:text-[#17171c] dark:decoration-[#2a2a32] dark:hover:text-[#f5f5f4]"
            >
              docs.md
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="/openapi.json"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-[#d9d9dd] underline-offset-4 hover:text-[#17171c] dark:decoration-[#2a2a32] dark:hover:text-[#f5f5f4]"
            >
              openapi.json
            </a>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:mt-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.28px] text-[#75758a] sm:text-[12px] dark:text-[#a1a1aa]">
              API v1 · Public HTTPS Reference
            </span>
            <h1 className="font-display mt-1.5 text-[32px] font-normal leading-[1.08] tracking-[-0.02em] text-[#212121] sm:mt-2 sm:text-[46px] lg:text-[52px] dark:text-[#f5f5f4]">
              Time API Gateway
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.28px] text-[#75758a] dark:text-[#a1a1aa]">
                Base URL
              </span>
              <button
                type="button"
                onClick={handleCopyBaseUrl}
                title="Copy Base URL"
                className="font-mono-tech inline-flex items-center gap-2 rounded-[6px] border border-[#d9d9dd] bg-[#eeece7]/50 px-2.5 py-1 text-[12px] text-[#212121] transition-colors hover:border-[#17171c] dark:border-[#2a2a32] dark:bg-[#17171c] dark:text-[#f5f5f4] dark:hover:border-[#f5f5f4]"
              >
                <span>{DEFAULT_CHRONOS_BASE_URL}</span>
                <span className="text-[11px] text-[#75758a] dark:text-[#a1a1aa]">
                  {copiedBaseUrl ? "Copied" : "Copy"}
                </span>
              </button>
            </div>
          </div>
          <div className="flex flex-col gap-4 lg:items-end">
            <p className="max-w-[460px] text-[14px] leading-[1.55] text-[#616161] sm:text-[15px] lg:text-right dark:text-[#a1a1aa]">
              Retrieve authoritative server UTC, convert IANA time zones, and detect caller
              country without trusting local OS clocks.
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyForAi}
                className="inline-flex items-center gap-2 rounded-[32px] bg-[#17171c] px-4 py-2 text-[13px] font-medium text-white transition-colors duration-200 hover:bg-[#2a2a32] dark:bg-[#f5f5f4] dark:text-[#17171c] dark:hover:bg-[#e4e4e7]"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
                  <path
                    d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5"
                    stroke="currentColor"
                    strokeWidth="1.3"
                  />
                </svg>
                <span>{copiedAi ? "Copied for AI" : "Copy for AI"}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadMarkdown}
                className="inline-flex items-center gap-2 rounded-[32px] border border-[#d9d9dd] bg-white px-4 py-2 text-[13px] font-medium text-[#212121] transition-colors duration-200 hover:border-[#17171c] dark:border-[#2a2a32] dark:bg-[#17171c] dark:text-[#f5f5f4] dark:hover:border-[#f5f5f4]"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M8 2.5v7.5m0 0-3-3m3 3 3-3M2.5 12.5v1a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-1"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>Download .md</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Mobile / Tablet Section Jump Bar */}
      <nav
        aria-label="Documentation sections mobile"
        className="sticky top-[64px] z-20 -mx-4 flex gap-2 overflow-x-auto border-b border-[#e5e7eb] bg-white/95 px-4 py-2.5 backdrop-blur-[2px] [scrollbar-width:none] lg:hidden dark:border-[#2a2a32] dark:bg-[#111115]/95 [&::-webkit-scrollbar]:hidden"
      >
        {DOC_SECTIONS.map((section) => {
          const isActive = activeSectionId === section.id;
          return (
            <a
              key={section.id}
              href={`#${section.id}`}
              onClick={() => setActiveSectionId(section.id)}
              className={`shrink-0 rounded-[32px] border px-3 py-1 text-[12px] transition-colors duration-150 ${
                isActive
                  ? "border-[#17171c] bg-[#17171c] font-medium text-white dark:border-[#f5f5f4] dark:bg-[#f5f5f4] dark:text-[#17171c]"
                  : "border-[#d9d9dd] bg-white text-[#616161] dark:border-[#2a2a32] dark:bg-[#17171c] dark:text-[#a1a1aa]"
              }`}
            >
              {section.label}
            </a>
          );
        })}
      </nav>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:mt-12 lg:grid-cols-12 lg:gap-12">
        {/* Desktop Sticky Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <nav aria-label="Documentation sections" className="sticky top-24 space-y-1.5 text-[14px]">
            <p className="font-mono-tech mb-3 pl-3 text-[11px] uppercase tracking-[0.28px] text-[#93939f] dark:text-[#71717a]">
              Endpoints
            </p>
            {DOC_SECTIONS.filter((s) => s.group === "endpoints").map((section) => {
              const isActive = activeSectionId === section.id;
              return (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  onClick={() => setActiveSectionId(section.id)}
                  aria-current={isActive ? "location" : undefined}
                  className={`block border-l-2 py-1 pl-3 transition-colors ${
                    isActive
                      ? "border-[#003c33] font-medium text-[#17171c] dark:border-[#f5f5f4] dark:text-[#f5f5f4]"
                      : "border-transparent text-[#616161] hover:border-[#d9d9dd] hover:text-[#17171c] dark:text-[#a1a1aa] dark:hover:border-[#3f3f4a] dark:hover:text-[#f5f5f4]"
                  }`}
                >
                  {section.fullLabel}
                </a>
              );
            })}
            <div className="my-4 border-t border-[#e5e7eb] dark:border-[#2a2a32]" />
            {DOC_SECTIONS.filter((s) => s.group === "guides").map((section) => {
              const isActive = activeSectionId === section.id;
              return (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  onClick={() => setActiveSectionId(section.id)}
                  aria-current={isActive ? "location" : undefined}
                  className={`block border-l-2 py-1 pl-3 transition-colors ${
                    isActive
                      ? "border-[#003c33] font-medium text-[#17171c] dark:border-[#f5f5f4] dark:text-[#f5f5f4]"
                      : "border-transparent text-[#616161] hover:border-[#d9d9dd] hover:text-[#17171c] dark:text-[#a1a1aa] dark:hover:border-[#3f3f4a] dark:hover:text-[#f5f5f4]"
                  }`}
                >
                  {section.fullLabel}
                </a>
              );
            })}
          </nav>
        </aside>

        {/* Flat Rule-Separated Content */}
        <div className="min-w-0 divide-y divide-[#e5e7eb] lg:col-span-9 dark:divide-[#2a2a32]">
          {/* Endpoint 1 */}
          <section id="ep-time" className="scroll-mt-32 pb-8 sm:pb-10 lg:scroll-mt-24">
            <div className="flex items-center gap-2.5">
              <span className="font-mono-tech rounded-[4px] bg-[#edfce9] px-2 py-0.5 text-[11px] font-medium text-[#003c33] dark:bg-[#003c33]/70 dark:text-[#a7f3d0]">
                GET
              </span>
              <a
                href={`${DEFAULT_CHRONOS_BASE_URL}/api/v1/time`}
                target="_blank"
                rel="noreferrer"
                className="font-mono-tech text-[14px] text-[#212121] underline decoration-[#d9d9dd] underline-offset-4 hover:decoration-[#17171c] sm:text-[15px] dark:text-[#f5f5f4] dark:decoration-[#2a2a32] dark:hover:decoration-[#f5f5f4]"
              >
                /api/v1/time
              </a>
            </div>
            <p className="mt-2.5 text-[14px] leading-[1.6] text-[#616161] sm:text-[15px] dark:text-[#a1a1aa]">
              Returns authoritative server UTC in milliseconds, Unix seconds, and ISO-8601.
            </p>
            <pre className="font-mono-tech mt-4 max-w-full overflow-x-auto rounded-[8px] bg-[#17171c] p-3.5 text-[12px] leading-[1.6] text-[#eeece7] sm:p-4 sm:text-[13px] dark:border dark:border-[#2a2a32]">
{`{
  "success": true,
  "timestamp": 1796820000000,
  "unix": 1796820000,
  "iso": "2026-12-09T12:00:00.000Z",
  "timezone": "UTC"
}`}
            </pre>
          </section>

          {/* Endpoint 2 */}
          <section id="ep-timezone" className="scroll-mt-32 py-8 sm:py-10 lg:scroll-mt-24">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="font-mono-tech shrink-0 rounded-[4px] bg-[#edfce9] px-2 py-0.5 text-[11px] font-medium text-[#003c33] dark:bg-[#003c33]/70 dark:text-[#a7f3d0]">
                GET
              </span>
              <a
                href={`${DEFAULT_CHRONOS_BASE_URL}/api/v1/timezone?tz=Asia/Kolkata`}
                target="_blank"
                rel="noreferrer"
                className="font-mono-tech break-all text-[13px] text-[#212121] underline decoration-[#d9d9dd] underline-offset-4 hover:decoration-[#17171c] sm:break-normal sm:text-[15px] dark:text-[#f5f5f4] dark:decoration-[#2a2a32] dark:hover:decoration-[#f5f5f4]"
              >
                /api/v1/timezone?tz=Asia/Kolkata
              </a>
            </div>
            <p className="mt-2.5 text-[14px] leading-[1.6] text-[#616161] sm:text-[15px] dark:text-[#a1a1aa]">
              Converts server UTC into any supported IANA timezone with DST state and numeric UTC
              offset. Invalid timezones return <code className="font-mono-tech">400 INVALID_TIMEZONE</code>.
            </p>
            <pre className="font-mono-tech mt-4 max-w-full overflow-x-auto rounded-[8px] bg-[#17171c] p-3.5 text-[12px] leading-[1.6] text-[#eeece7] sm:p-4 sm:text-[13px] dark:border dark:border-[#2a2a32]">
{`{
  "success": true,
  "utc_timestamp": 1796820000000,
  "timezone": "Asia/Kolkata",
  "local_date": "2026-12-09",
  "local_time": "17:30:00",
  "utc_offset": "+05:30",
  "utc_offset_minutes": 330,
  "abbreviation": "IST",
  "is_dst": false,
  "iso": "2026-12-09T17:30:00+05:30"
}`}
            </pre>
          </section>

          {/* Endpoint 3: Location */}
          <section id="ep-location" className="scroll-mt-32 py-8 sm:py-10 lg:scroll-mt-24">
            <div className="flex items-center gap-2.5">
              <span className="font-mono-tech rounded-[4px] bg-[#edfce9] px-2 py-0.5 text-[11px] font-medium text-[#003c33] dark:bg-[#003c33]/70 dark:text-[#a7f3d0]">
                GET
              </span>
              <a
                href={`${DEFAULT_CHRONOS_BASE_URL}/api/v1/location`}
                target="_blank"
                rel="noreferrer"
                className="font-mono-tech text-[14px] text-[#212121] underline decoration-[#d9d9dd] underline-offset-4 hover:decoration-[#17171c] sm:text-[15px] dark:text-[#f5f5f4] dark:decoration-[#2a2a32] dark:hover:decoration-[#f5f5f4]"
              >
                /api/v1/location
              </a>
            </div>
            <p className="mt-2.5 text-[14px] leading-[1.6] text-[#616161] sm:text-[15px] dark:text-[#a1a1aa]">
              Detects the caller&apos;s country, city, and IANA timezone from Cloudflare edge
              metadata and returns local time in that country.
            </p>
            <pre className="font-mono-tech mt-4 max-w-full overflow-x-auto rounded-[8px] bg-[#17171c] p-3.5 text-[12px] leading-[1.6] text-[#eeece7] sm:p-4 sm:text-[13px] dark:border dark:border-[#2a2a32]">
{`{
  "success": true,
  "detected": true,
  "source": "cloudflare-edge",
  "city": "New Delhi",
  "country": "India",
  "country_code": "IN",
  "timezone": "Asia/Kolkata",
  "time": { "local_date": "2026-12-09", "local_time": "20:55:00", "utc_offset": "+05:30" }
}`}
            </pre>
          </section>

          {/* Endpoint 4: Health */}
          <section id="ep-health" className="scroll-mt-32 py-8 sm:py-10 lg:scroll-mt-24">
            <div className="flex items-center gap-2.5">
              <span className="font-mono-tech rounded-[4px] bg-[#edfce9] px-2 py-0.5 text-[11px] font-medium text-[#003c33] dark:bg-[#003c33]/70 dark:text-[#a7f3d0]">
                GET
              </span>
              <a
                href={`${DEFAULT_CHRONOS_BASE_URL}/api/v1/health`}
                target="_blank"
                rel="noreferrer"
                className="font-mono-tech text-[14px] text-[#212121] underline decoration-[#d9d9dd] underline-offset-4 hover:decoration-[#17171c] sm:text-[15px] dark:text-[#f5f5f4] dark:decoration-[#2a2a32] dark:hover:decoration-[#f5f5f4]"
              >
                /api/v1/health
              </a>
            </div>
            <p className="mt-2.5 text-[14px] leading-[1.6] text-[#616161] sm:text-[15px] dark:text-[#a1a1aa]">
              Returns operational status (<code className="font-mono-tech">ok</code>), current UTC
              timestamp, and API version.
            </p>
          </section>

          {/* Security & Accuracy Notes */}
          <section id="usage-notes" className="scroll-mt-32 py-8 sm:py-10 lg:scroll-mt-24">
            <div className="rounded-[8px] bg-[#eeece7]/55 p-5 sm:p-6 dark:border dark:border-[#2a2a32] dark:bg-[#17171c]">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.28px] text-[#75758a] dark:text-[#a1a1aa]">
                Security &amp; Accuracy
              </span>
              <h2 className="mt-1.5 text-[20px] font-normal text-[#212121] sm:text-[24px] dark:text-[#f5f5f4]">
                Using This Gateway in Subscription Software
              </h2>
              <p className="mt-2.5 text-[14px] leading-[1.6] text-[#616161] sm:text-[15px] dark:text-[#a1a1aa]">
                Compare expiry timestamps in UTC against{" "}
                <code className="font-mono-tech">GET /api/v1/time</code> over HTTPS rather than
                trusting the local OS clock. Responses enforce{" "}
                <code className="font-mono-tech">Cache-Control: no-store</code> and edge rate
                limiting (<code className="font-mono-tech">429 RATE_LIMITED</code>).
              </p>
            </div>
          </section>

          {/* Code Examples */}
          <section id="integration" className="scroll-mt-32 pt-8 sm:pt-10 lg:scroll-mt-24">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.28px] text-[#75758a] dark:text-[#a1a1aa]">
                  Client Integration
                </span>
                <h2 className="mt-1 text-[20px] font-normal text-[#212121] sm:text-[24px] dark:text-[#f5f5f4]">
                  Code Examples
                </h2>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(INTEGRATION_EXAMPLES[lang].code)}
                className="self-start rounded-[32px] border border-[#d9d9dd] px-3.5 py-1.5 text-[13px] text-[#212121] transition-colors duration-200 hover:border-[#17171c] sm:self-auto dark:border-[#2a2a32] dark:text-[#f5f5f4] dark:hover:border-[#f5f5f4]"
              >
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <div
              ref={tabListRef}
              role="tablist"
              aria-label="Client language examples"
              className="relative mt-4 flex flex-wrap gap-1.5 rounded-[16px] border border-[#d9d9dd] bg-[#eeece7]/60 p-1 sm:inline-flex sm:rounded-[32px] dark:border-[#2a2a32] dark:bg-[#17171c]"
            >
              {pillStyle.ready && (
                <span
                  aria-hidden="true"
                  style={{
                    width: `${pillStyle.width}px`,
                    height: `${pillStyle.height}px`,
                    transform: `translate3d(${pillStyle.left}px, ${pillStyle.top}px, 0)`,
                  }}
                  className="pointer-events-none absolute top-0 left-0 rounded-[32px] bg-[#17171c] transition-[transform,width,height] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-[#f5f5f4]"
                />
              )}
              {(Object.keys(INTEGRATION_EXAMPLES) as IntegrationLang[]).map((key) => {
                const isActive = lang === key;
                return (
                  <button
                    key={key}
                    ref={(el) => {
                      tabRefs.current[key] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setLang(key)}
                    className={`relative z-10 rounded-[32px] px-3 py-1.5 text-[12.5px] font-medium transition-colors duration-200 sm:px-3.5 sm:text-[13px] ${
                      isActive
                        ? "text-white dark:text-[#17171c]"
                        : "text-[#616161] hover:text-[#212121] dark:text-[#a1a1aa] dark:hover:text-[#f5f5f4]"
                    }`}
                  >
                    {INTEGRATION_EXAMPLES[key].label}
                  </button>
                );
              })}
            </div>

            <pre
              key={lang}
              className="animate-chronos-enter font-mono-tech mt-4 max-w-full overflow-x-auto rounded-[8px] bg-[#17171c] p-3.5 text-[12px] leading-[1.6] text-[#eeece7] sm:p-5 sm:text-[12.5px] sm:leading-[1.65] dark:border dark:border-[#2a2a32]"
            >
              {INTEGRATION_EXAMPLES[lang].code}
            </pre>
          </section>
        </div>
      </div>
    </main>
  );
}
