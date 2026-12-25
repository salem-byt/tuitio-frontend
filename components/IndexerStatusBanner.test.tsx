// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import type { IndexerStatus } from "@/lib/api";

const { indexer } = vi.hoisted(() => ({ indexer: vi.fn() }));

vi.mock("@/lib/api", () => ({ api: { indexer } }));

import { IndexerStatusBanner } from "./IndexerStatusBanner";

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

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("IndexerStatusBanner (#10)", () => {
  it("shows nothing while the indexer is healthy", async () => {
    indexer.mockResolvedValue(status());
    render(<IndexerStatusBanner pollMs={60_000} />);
    await waitFor(() => expect(indexer).toHaveBeenCalledOnce());
    expect(screen.queryByTestId("indexer-stale-banner")).toBeNull();
  });

  it("shows the consequence message when lag exceeds the threshold", async () => {
    indexer.mockResolvedValue(status({ lag_ledgers: 40 }));
    render(<IndexerStatusBanner pollMs={60_000} threshold={20} />);
    const banner = await screen.findByTestId("indexer-stale-banner");
    expect(banner.textContent).toContain("Figures may be out of date");
    expect(banner.textContent).toContain("On-chain actions still work");
  });

  it("shows the banner for an unreconciled history gap", async () => {
    indexer.mockResolvedValue(
      status({
        last_gap_from: 100,
        last_gap_to: 200,
        last_gap_at: "2026-12-23T09:00:00Z",
      }),
    );
    render(<IndexerStatusBanner pollMs={60_000} />);
    expect(await screen.findByTestId("indexer-stale-banner")).toBeTruthy();
  });

  it("degrades silently when /api/indexer is unavailable", async () => {
    indexer.mockRejectedValue(new Error("503"));
    render(<IndexerStatusBanner pollMs={60_000} />);
    await waitFor(() => expect(indexer).toHaveBeenCalledOnce());
    expect(screen.queryByTestId("indexer-stale-banner")).toBeNull();
  });
});
