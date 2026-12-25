import { describe, expect, it } from "vitest";
import type { IndexerStatus } from "./api";
import {
  DEFAULT_INDEXER_LAG_LEDGERS,
  INDEXER_STALE_MESSAGE,
  hasUnreconciledGap,
  indexerNotice,
  isIndexerStale,
  parseIndexerLagThreshold,
} from "./indexer";

function status(overrides: Partial<IndexerStatus> = {}): IndexerStatus {
  return {
    cursor_ledger: 1000,
    chain_tip: 1000,
    lag_ledgers: 0,
    updated_at: "2026-12-23T10:00:00Z",
    stale_seconds: 5,
    last_gap_from: null,
    last_gap_to: null,
    last_gap_at: null,
    last_reconcile_at: null,
    last_reconcile_repairs: null,
    ...overrides,
  };
}

describe("parseIndexerLagThreshold", () => {
  it("defaults when unset, empty or invalid", () => {
    expect(parseIndexerLagThreshold(undefined)).toBe(DEFAULT_INDEXER_LAG_LEDGERS);
    expect(parseIndexerLagThreshold("")).toBe(DEFAULT_INDEXER_LAG_LEDGERS);
    expect(parseIndexerLagThreshold("abc")).toBe(DEFAULT_INDEXER_LAG_LEDGERS);
    expect(parseIndexerLagThreshold("-1")).toBe(DEFAULT_INDEXER_LAG_LEDGERS);
    expect(parseIndexerLagThreshold("1.5")).toBe(DEFAULT_INDEXER_LAG_LEDGERS);
  });

  it("honours a configured non-negative integer, including zero", () => {
    expect(parseIndexerLagThreshold("0")).toBe(0);
    expect(parseIndexerLagThreshold(" 50 ")).toBe(50);
  });
});

describe("indexer staleness", () => {
  it("stays silent while lag is within the threshold", () => {
    expect(isIndexerStale(status({ lag_ledgers: 20 }))).toBe(false);
    expect(indexerNotice(status())).toBeNull();
  });

  it("warns when lag exceeds the threshold", () => {
    expect(isIndexerStale(status({ lag_ledgers: 21 }))).toBe(true);
    expect(isIndexerStale(status({ lag_ledgers: 5 }), 4)).toBe(true);
    expect(indexerNotice(status({ lag_ledgers: 21 }))).toBe(INDEXER_STALE_MESSAGE);
  });

  it("warns when a skipped history gap has never been reconciled", () => {
    const s = status({ last_gap_from: 100, last_gap_to: 200, last_gap_at: "2026-12-23T09:00:00Z" });
    expect(hasUnreconciledGap(s)).toBe(true);
    expect(isIndexerStale(s)).toBe(true);
  });

  it("warns when a gap was recorded after the last reconciliation", () => {
    const s = status({
      last_gap_from: 100,
      last_gap_to: 200,
      last_gap_at: "2026-12-23T10:00:00Z",
      last_reconcile_at: "2026-12-23T09:00:00Z",
    });
    expect(hasUnreconciledGap(s)).toBe(true);
    expect(isIndexerStale(s)).toBe(true);
  });

  it("clears the warning once reconciliation runs after the gap", () => {
    const s = status({
      last_gap_from: 100,
      last_gap_to: 200,
      last_gap_at: "2026-12-23T09:00:00Z",
      last_reconcile_at: "2026-12-23T10:00:00Z",
    });
    expect(hasUnreconciledGap(s)).toBe(false);
    expect(isIndexerStale(s)).toBe(false);
  });

  it("explains the consequence rather than the mechanism", () => {
    expect(INDEXER_STALE_MESSAGE).toContain("Figures may be out of date");
    expect(INDEXER_STALE_MESSAGE).toContain("On-chain actions still work");
  });
});
