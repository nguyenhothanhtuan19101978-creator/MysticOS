import { describe, expect, it, vi } from "vitest";
import {
  collectXSMBLive,
  validateXSMBRecord,
  XOSOVN_HISTORY_URL,
  XOSOVN_LIVE_URL,
  type XSMBTier,
} from "./xsmb-live-collector.js";

const tiers: Record<XSMBTier, string[]> = {
  db: ["00001"],
  g1: ["00002"],
  g2: ["00003", "00004"],
  g3: ["00005", "00006", "00007", "00008", "00009", "00010"],
  g4: ["0011", "0012", "0013", "0014"],
  g5: ["0015", "0016", "0017", "0018", "0019", "0020"],
  g6: ["021", "022", "023"],
  g7: ["24", "25", "26", "27"],
};
const today = "2026-12-27";
const record = (data: unknown = tiers) => ({ date: today, data });
const response = (data: unknown) =>
  ({ ok: true, status: 200, json: async () => ({ data }) }) as Response;

describe("XSMB live collector", () => {
  it("requests up to 10 history records for the fallback endpoint", () => {
    expect(XOSOVN_HISTORY_URL).toBe(
      "https://api.xosovnm.net/api/lottery/region/mien-bac?limit=10",
    );
  });

  it("validates exactly 8 tiers / 27 results and preserves leading zeroes", () => {
    const results = validateXSMBRecord(record(), today);
    expect(Object.values(results).flat()).toHaveLength(27);
    expect(results.db[0]).toBe("00001");
    expect(results.g4[0]).toBe("0011");
    expect(results.g5[0]).toBe("0015");
    expect(results.g6[0]).toBe("021");
    expect(results.g7[3]).toBe("27");
  });

  it("normalizes integer API results and restores leading zeroes", () => {
    const numeric = {
      ...tiers,
      db: 1,
      g4: [6034, 12, 13, 14],
      g5: [7262, 3025, 4215, 331, 2308, 3957],
      g6: [629, 753, 998],
      g7: [7, 25, 26, 27],
    };
    const results = validateXSMBRecord(record(numeric), today);
    expect(results.db).toEqual(["00001"]);
    expect(results.g4).toEqual(["6034", "0012", "0013", "0014"]);
    expect(results.g5).toEqual([
      "7262",
      "3025",
      "4215",
      "0331",
      "2308",
      "3957",
    ]);
    expect(results.g6).toEqual(["629", "753", "998"]);
    expect(results.g7).toEqual(["07", "25", "26", "27"]);
    expect(Object.values(results).flat()).toHaveLength(27);
  });

  it("rejects negative, oversized, fractional and non-numeric prize values", () => {
    for (const value of [-1, 100000, 1.5, NaN, null, true]) {
      expect(() =>
        validateXSMBRecord(record({ ...tiers, db: value }), today),
      ).toThrow(/invalid \\d-digit result/);
    }
  });

  it("falls back to the history endpoint when live data is null", async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(response(null))
      .mockResolvedValueOnce(response([record()]));
    const snapshot = await collectXSMBLive({
      fetcher,
      now: new Date("2026-12-27T12:00:00.000Z"),
    });
    expect(fetcher).toHaveBeenNthCalledWith(
      1,
      XOSOVN_LIVE_URL,
      expect.any(Object),
    );
    expect(fetcher).toHaveBeenNthCalledWith(
      2,
      XOSOVN_HISTORY_URL,
      expect.any(Object),
    );
    expect(snapshot.resultCount).toBe(27);
    expect(snapshot.sourceUrl).toBe(XOSOVN_HISTORY_URL);
  });

  it("rejects incomplete data and does not return a snapshot after network failure", async () => {
    const incomplete = { ...tiers, g7: ["00024", "00025"] };
    expect(() => validateXSMBRecord(record(incomplete), today)).toThrow(
      /exactly 4/,
    );
    const fetcher = vi
      .fn<typeof fetch>()
      .mockRejectedValue(new Error("offline"));
    await expect(
      collectXSMBLive({ fetcher, now: new Date("2026-12-27T12:00:00.000Z") }),
    ).rejects.toThrow(/Both Xổ Số VN endpoints/);
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("rejects a non-empty g8 instead of silently remapping it", () => {
    expect(() =>
      validateXSMBRecord(record({ ...tiers, g8: ["12345"] }), today),
    ).toThrow(/g8/);
  });
});
