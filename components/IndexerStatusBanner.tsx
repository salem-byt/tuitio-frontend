"use client";

// Small, non-blocking notice when the backend read model is stale: the indexer
// trails the chain tip by more than the configured threshold, or a skipped
// history gap has not yet been reconciled (#10). It shows nothing at all while
// the indexer is healthy, degrades silently if /api/indexer is unavailable, and
// never intercepts clicks — writes go straight to the chain regardless.

import { useEffect, useState } from "react";
import { api, type IndexerStatus } from "@/lib/api";
import { indexerNotice } from "@/lib/indexer";
import { parseIndexerLagThreshold } from "@/lib/indexer";

const POLL_MS = 15_000;

export function IndexerStatusBanner({
  pollMs = POLL_MS,
  threshold = parseIndexerLagThreshold(process.env.NEXT_PUBLIC_INDEXER_LAG_LEDGERS),
}: {
  pollMs?: number;
  threshold?: number;
} = {}) {
  const [status, setStatus] = useState<IndexerStatus | null>(null);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;

    async function tick() {
      try {
        const next = await api.indexer();
        if (active) setStatus(next);
      } catch {
        // The endpoint is unavailable: hide the banner silently rather than
        // surfacing an error for a health hint the user cannot act on.
        if (active) setStatus(null);
      }
      if (active) timer = setTimeout(tick, pollMs);
    }

    tick();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [pollMs]);

  const message = status ? indexerNotice(status, threshold) : null;
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="indexer-stale-banner"
      className="border-b border-amber-500/30 bg-amber-500/10 px-6 py-2 text-center text-sm text-amber-200"
    >
      {message}
    </div>
  );
}
