import { describe, expect, it } from "vitest";
import {
  isValidXSMBResults,
  resolveXSMBSnapshotSourceMode,
} from "./xsmb-live-data-vite-plugin.js";

describe("resolveXSMBSnapshotSourceMode", () => {
  it("returns LIVE only for a fresh snapshot with no later failed attempt", () => {
    expect(resolveXSMBSnapshotSourceMode(60_000, false, true)).toBe("LIVE");
  });

  it("returns LOCAL when the valid snapshot is not for today's Vietnam draw", () => {
    expect(resolveXSMBSnapshotSourceMode(60_000, false, false)).toBe("LOCAL");
  });

  it("returns LOCAL when the latest collector attempt failed", () => {
    expect(resolveXSMBSnapshotSourceMode(60_000, true, true)).toBe("LOCAL");
  });

  it("returns LOCAL for stale, future-dated, or invalid-age snapshots", () => {
    expect(resolveXSMBSnapshotSourceMode(26 * 60 * 60 * 1000 + 1, false, true)).toBe(
      "LOCAL",
    );
    expect(resolveXSMBSnapshotSourceMode(-1, false, true)).toBe("LOCAL");
    expect(resolveXSMBSnapshotSourceMode(Number.NaN, false, true)).toBe("LOCAL");
  });
});

describe("isValidXSMBResults", () => {
  const validResults = {
    db: ["12345"],
    g1: ["12345"],
    g2: ["12345", "23456"],
    g3: ["12345", "23456", "34567", "45678", "56789", "67890"],
    g4: ["1234", "2345", "3456", "4567"],
    g5: ["1234", "2345", "3456", "4567", "5678", "6789"],
    g6: ["123", "234", "345"],
    g7: ["12", "34", "56", "78"],
  };

  it("accepts the official digit width for every XSMB tier", () => {
    expect(isValidXSMBResults(validResults)).toBe(true);
  });

  it("rejects five-digit values in Giải năm, sáu, and bảy", () => {
    expect(
      isValidXSMBResults({
        ...validResults,
        g5: ["01234", ...validResults.g5.slice(1)],
      }),
    ).toBe(false);
    expect(
      isValidXSMBResults({
        ...validResults,
        g6: ["00123", ...validResults.g6.slice(1)],
      }),
    ).toBe(false);
    expect(
      isValidXSMBResults({
        ...validResults,
        g7: ["00012", ...validResults.g7.slice(1)],
      }),
    ).toBe(false);
  });
});
