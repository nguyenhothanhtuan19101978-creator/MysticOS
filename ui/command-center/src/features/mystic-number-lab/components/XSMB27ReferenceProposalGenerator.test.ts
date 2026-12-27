import { describe, expect, it } from "vitest";
import type {
  XSMBLiveResponse,
  XSMBLiveSnapshot,
} from "./XSMBLiveDataContract";
import { generateXSMB27ReferenceProposals } from "./XSMB27ReferenceProposalGenerator";

const now = new Date("2026-12-27T12:00:00.000Z");

function makeSnapshot(): XSMBLiveSnapshot {
  const values = (count: number, offset: number) =>
    Array.from({ length: count }, (_, index) =>
      String(offset + index).padStart(5, "0"),
    );

  return {
    schemaVersion: 1,
    source: "LIVE",
    sourceUrl: "https://api.xosovnm.net/api/live/today?region=mien-bac",
    resultCount: 27,
    drawDate: "2026-12-27",
    fetchedAt: "2026-12-27T11:00:00.000Z",
    contentHash: "sha256:" + "a".repeat(64),
    provider: "XoSoVN",
    results: {
      db: values(1, 12345),
      g1: values(1, 23456),
      g2: values(2, 34567),
      g3: values(6, 45670),
      g4: values(4, 56780),
      g5: values(6, 67890),
      g6: values(3, 78900),
      g7: values(4, 89000),
    },
  };
}

function liveResponse(snapshot = makeSnapshot()): XSMBLiveResponse {
  return { sourceMode: "LIVE", snapshot };
}

describe("generateXSMB27ReferenceProposals", () => {
  it("generates four reproducible, correctly formatted reference samples", () => {
    const source = liveResponse();
    const first = generateXSMB27ReferenceProposals(source, now);
    const second = generateXSMB27ReferenceProposals(source, now);

    expect(first).toEqual(second);
    expect(first.status).toBe("ready");
    if (first.status !== "ready") return;

    const { proposals } = first;
    expect(proposals.generatorId).toBe("xsmb-uniform-reference-v1");
    expect(proposals.generatorVersion).toBe("1.0.0");
    expect(proposals.prng).toBe("xorshift32");
    expect(proposals.seed).toMatch(/^fnv1a32:[a-f0-9]{8}$/);
    expect(proposals.source.contentHash).toBe(source.snapshot?.contentHash);
    expect(proposals.values.de).toMatch(/^\d{2}$/);
    expect(proposals.values.threeCang).toMatch(/^\d{3}$/);
    expect(proposals.values.bachThu).toMatch(/^\d{2}$/);
    expect(proposals.values.songThu).toHaveLength(2);
    expect(proposals.values.songThu[0]).toMatch(/^\d{2}$/);
    expect(proposals.values.songThu[1]).toMatch(/^\d{2}$/);
    expect(proposals.values.songThu[0]).not.toBe(proposals.values.songThu[1]);
    expect(proposals.limitations.join(" ")).toContain("không phải dự báo");
  });

  it("blocks LOCAL and DEMO snapshots instead of generating suggestions", () => {
    const snapshot = makeSnapshot();
    for (const sourceMode of ["LOCAL", "DEMO"] as const) {
      const result = generateXSMB27ReferenceProposals(
        { sourceMode, snapshot },
        now,
      );
      expect(result.status).toBe("blocked");
    }
  });

  it("blocks a snapshot from a different Vietnam draw date", () => {
    const snapshot = { ...makeSnapshot(), drawDate: "2026-12-26" };
    const result = generateXSMB27ReferenceProposals(
      liveResponse(snapshot),
      now,
    );
    expect(result).toMatchObject({
      status: "blocked",
      reason: expect.stringContaining("không thuộc ngày Việt Nam hiện tại"),
    });
  });

  it("blocks incomplete or malformed 27-result payloads", () => {
    const snapshot = makeSnapshot();
    const malformed = {
      ...snapshot,
      results: {
        ...snapshot.results,
        g7: ["1234", "00002", "00003", "00004"],
      },
    } as unknown as XSMBLiveSnapshot;
    const result = generateXSMB27ReferenceProposals(
      liveResponse(malformed),
      now,
    );
    expect(result).toMatchObject({
      status: "blocked",
      reason: expect.stringContaining("tier g7"),
    });
  });

  it("blocks snapshots outside the freshness window", () => {
    const snapshot = {
      ...makeSnapshot(),
      fetchedAt: "2026-12-25T12:00:00.000Z",
    };
    const result = generateXSMB27ReferenceProposals(
      liveResponse(snapshot),
      now,
    );
    expect(result).toMatchObject({
      status: "blocked",
      reason: expect.stringContaining("đã cũ"),
    });
  });
});
