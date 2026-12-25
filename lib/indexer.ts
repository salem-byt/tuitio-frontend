// Pure helpers for deciding whether the indexer is stale enough to warn about.
//
// The UI should say nothing while the indexer is healthy. A warning appears
// only when the read model trails the chain tip by more than a configurable
// number of ledgers, or when a skipped history gap has not yet been reconciled.
// The wording tells the user the consequence (figures may be out of date)
// rather than the mechanism.

import type { IndexerStatus } from "./api";

/// How many ledgers the indexer may trail the chain tip before the banner
/// appears. Tunable via NEXT_PUBLIC_INDEXER_LAG_LEDGERS; roughly 5s per ledger.
export const DEFAULT_INDEXER_LAG_LEDGERS = 20;

/// Parse a non-negative integer threshold, falling back for anything invalid.
/// Zero is allowed so tests (or deployments) can warn on any lag at all.
export function parseIndexerLagThreshold(
  raw: string | undefined,
  fallback = DEFAULT_INDEXER_LAG_LEDGERS,
): number {
  const trimmed = raw?.trim();
  if (!trimmed || !/^\d+$/.test(trimmed)) return fallback;
  const n = Number(trimmed);
  return Number.isSafeInteger(n) ? n : fallback;
}

function timestamp(value: string | null | undefined): number | null {
  if (!value) return null;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? null : parsed;
}

/// True when the indexer skipped a stretch of history and reconciliation has
/// not run since that gap was recorded.
export function hasUnreconciledGap(status: IndexerStatus): boolean {
  if (status.last_gap_from === null && status.last_gap_to === null) return false;
  const gapAt = timestamp(status.last_gap_at);
  if (gapAt === null) return true;
  const reconciledAt = timestamp(status.last_reconcile_at);
  return reconciledAt === null || reconciledAt < gapAt;
}

/// True when the read model is behind by more than `threshold` ledgers, or a
/// history gap is still unreconciled.
export function isIndexerStale(
  status: IndexerStatus,
  threshold = DEFAULT_INDEXER_LAG_LEDGERS,
): boolean {
  return status.lag_ledgers > threshold || hasUnreconciledGap(status);
}

/// User-facing warning. It states the consequence, not how the indexer works,
/// and reassures the user that writes are unaffected.
export const INDEXER_STALE_MESSAGE =
  "Figures may be out of date. On-chain actions still work and go straight to the chain.";

/// Returns the banner message when stale, or null while healthy.
export function indexerNotice(
  status: IndexerStatus,
  threshold = DEFAULT_INDEXER_LAG_LEDGERS,
): string | null {
  return isIndexerStale(status, threshold) ? INDEXER_STALE_MESSAGE : null;
}
