import { describe, expect, it } from "vitest";
import { resolveXSMBSnapshotSourceMode } from "./xsmb-live-data-vite-plugin.js";

describe("resolveXSMBSnapshotSourceMode", () => {
  it("returns LIVE only for a fresh snapshot with no later failed attempt", () => {
    expect(resolveXSMBSnapshotSourceMode(60_000, false)).toBe("LIVE");
  });

  it("returns LOCAL when the latest collector attempt failed", () => {
    expect(resolveXSMBSnapshotSourceMode(60_000, true)).toBe("LOCAL");
  });

  it("returns LOCAL for stale, future-dated, or invalid-age snapshots", () => {
    expect(resolveXSMBSnapshotSourceMode(26 * 60 * 60 * 1000 + 1, false)).toBe(
      "LOCAL",
    );
    expect(resolveXSMBSnapshotSourceMode(-1, false)).toBe("LOCAL");
    expect(resolveXSMBSnapshotSourceMode(Number.NaN, false)).toBe("LOCAL");
  });
});
