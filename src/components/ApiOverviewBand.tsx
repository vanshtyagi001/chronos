import { useCallback, useEffect, useState } from "react";
import type { TimeResponse } from "@shared/types";

interface ApiOverviewBandProps {
  onOpenDocs: () => void;
}

export function ApiOverviewBand({ onOpenDocs }: ApiOverviewBandProps) {
  const [sample, setSample] = useState<TimeResponse | null>(null);
  const [httpStatus, setHttpStatus] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchSample = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/time", { cache: "no-store" });
      setHttpStatus(res.status);
      if (res.ok) {
        const data = (await res.json()) as TimeResponse;
        setSample(data);
      }
    } catch {
      setHttpStatus(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSample();
  }, [fetchSample]);

  const displayPayload: TimeResponse = sample ?? {
    success: true,
    timestamp: Date.now(),
    unix: Math.floor(Date.now() / 1000),
    iso: new Date().toISOString(),
    timezone: "UTC",
  };

  return (
    <section id="api-overview" className="mx-auto max-w-[1440px] px-4 pb-14 sm:px-6 sm:pb-20">
      <div className="rounded-[16px] bg-[#003c33] px-5 py-10 text-white sm:rounded-[22px] sm:px-10 sm:py-16 lg:px-12 lg:py-20 dark:border dark:border-white/10">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Column */}
          <div className="min-w-0 lg:col-span-6">
            <span className="font-mono-tech text-[12px] uppercase tracking-[0.28px] text-[#edfce9]/80 sm:text-[13px]">
              Time API Gateway · v1
            </span>
            <h2 className="font-display mt-3 text-[28px] font-normal leading-[1.12] tracking-[-0.02em] text-white sm:mt-4 sm:text-[38px] lg:text-[44px]">
              Authoritative UTC time at the edge.
            </h2>
            <p className="mt-5 text-[16px] leading-[1.6] text-white/80">
              Built on Cloudflare Workers so external applications—from web services to
              subscription-based desktop software—can query server-side UTC time and IANA time
              zones instead of relying on mutable local system clocks.
            </p>

            <ul className="mt-6 space-y-2.5 text-[14px] text-white/85">
              <li className="flex items-baseline gap-2.5">
                <span className="font-mono-tech text-white/50" aria-hidden="true">—</span>
                <span>Dynamic server-side UTC generation with <code className="font-mono-tech">no-store</code> caching</span>
              </li>
              <li className="flex items-baseline gap-2.5">
                <span className="font-mono-tech text-white/50" aria-hidden="true">—</span>
                <span>Canonical IANA timezone conversion with DST &amp; UTC offset metadata</span>
              </li>
              <li className="flex items-baseline gap-2.5">
                <span className="font-mono-tech text-white/50" aria-hidden="true">—</span>
                <span>Edge rate limiting &amp; predictable JSON responses</span>
              </li>
            </ul>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={onOpenDocs}
                className="rounded-[32px] bg-white px-6 py-3 text-[14px] font-medium text-[#17171c] transition-colors hover:bg-[#eeece7]"
              >
                Read API Documentation
              </button>
              <button
                type="button"
                onClick={fetchSample}
                disabled={loading}
                className="text-[15px] text-white underline decoration-white/60 underline-offset-4 transition-colors hover:decoration-white disabled:opacity-60"
              >
                {loading ? "Fetching..." : "Refresh live response"}
              </button>
            </div>
          </div>

          {/* Right Live Console Card */}
          <div className="min-w-0 lg:col-span-6">
            <div className="rounded-[8px] border border-white/15 bg-[#071829] p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono-tech rounded-[4px] bg-[#003c33] px-2 py-0.5 text-[11px] uppercase tracking-[0.28px] text-[#edfce9]">
                    GET
                  </span>
                  <code className="font-mono-tech text-[13px] text-white">
                    /api/v1/time
                  </code>
                </div>
                <span className="font-mono-tech rounded-[4px] bg-[#edfce9]/15 px-2 py-0.5 text-[11px] tracking-[0.28px] text-[#edfce9]">
                  {httpStatus ? `HTTP ${httpStatus} OK` : "LIVE PREVIEW"}
                </span>
              </div>

              <pre suppressHydrationWarning className="font-mono-tech mt-4 overflow-x-auto text-[13px] leading-[1.65] text-[#eeece7]">
                {JSON.stringify(displayPayload, null, 2)}
              </pre>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3.5 text-[12px] text-white/60">
                <span className="font-mono-tech">Cache-Control: no-store</span>
                <span className="font-mono-tech">Content-Type: application/json</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
