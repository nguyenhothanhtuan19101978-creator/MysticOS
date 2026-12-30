import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webcrypto } from "node:crypto";
import { deserialize, serialize } from "node:v8";
import { TextEncoder } from "node:util";
const clone = <T>(value: T): T => deserialize(serialize(value)) as T;
import {
  createXSMBArchiveResearchDataset,
  XSMB_ARCHIVE_RESEARCH_TIER_IDS,
  type XSMBArchiveResearchRecord,
  type XSMBArchiveTierResults,
} from "./XSMBArchiveResearchDataset.js";

const tiers: XSMBArchiveTierResults = {
  db: ["91568"],
  g1: ["24081"],
  g2: ["34274", "77041"],
  g3: ["18696", "76590", "10001", "20002", "30003", "40004"],
  g4: ["6034", "3027", "1234", "5678"],
  g5: ["7262", "3025", "4215", "0331", "2308", "3957"],
  g6: ["629", "753", "998"],
  g7: ["07", "39", "12", "45"],
};
const source = {
  sourceId: "xosovnm-xsmb-archive",
  provider: "XoSoVN" as const,
  sourceUrl: "https://api.xosovnm.net",
  upstreamOriginId: "https://api.xosovnm.net",
  upstreamOriginEvidence: "OBSERVED_FROM_SOURCE_URL" as const,
};
const hash = (c: string) => "sha256:" + c.repeat(64);
function makeRecord(
  date: string,
  drawId = "xsmb-" + date,
): XSMBArchiveResearchRecord {
  const results: XSMBArchiveTierResults = {
    db: [...tiers.db],
    g1: [...tiers.g1],
    g2: [...tiers.g2],
    g3: [...tiers.g3],
    g4: [...tiers.g4],
    g5: [...tiers.g5],
    g6: [...tiers.g6],
    g7: [...tiers.g7],
  };
  const projectedResults = XSMB_ARCHIVE_RESEARCH_TIER_IDS.flatMap((t) =>
    results[t].map((value, i) => ({
      resultId: t + "-" + (i + 1),
      tierId: t,
      ordinal: i + 1,
      value,
    })),
  );
  return {
    drawId,
    drawDate: date,
    resultCount: 27,
    originalResults: clone(results),
    results,
    projectedResults,
    manifest: {
      drawDate: date,
      archiveRelativePath: "xsmb-" + date + ".json",
      archiveFileHash: hash("a"),
      contentHash: hash("b"),
      normalizedContentHash: hash("c"),
      fetchedAt: date + "T20:00:00.000Z",
      provider: "XoSoVN",
      sourceUrl: "https://api.xosovnm.net/api/lottery/region/mien-bac",
      upstreamOriginId: "https://api.xosovnm.net",
      upstreamOriginEvidence: "OBSERVED_FROM_SOURCE_URL",
      archiveFormat: "STANDARD",
      projectionVersion: "xsmb-two-digit-last-two-v1",
      resultCount: 27,
    },
  };
}
const input = (records: readonly XSMBArchiveResearchRecord[]) => ({
  datasetId: "xsmb-test",
  source,
  manifestHash: hash("f"),
  records,
});
describe("XSMBArchiveResearchDataset", () => {
  beforeEach(() => {
    vi.stubGlobal("crypto", webcrypto);
    vi.stubGlobal("TextEncoder", TextEncoder);
  });
  afterEach(() => vi.unstubAllGlobals());
  it("sorts chronologically, binds counts and returns a deeply frozen defensive copy", async () => {
    const later = makeRecord("2026-12-02"),
      earlier = makeRecord("2026-12-01");
    const result = await createXSMBArchiveResearchDataset(
      input([later, earlier]),
    );
    expect(result).toMatchObject({
      mode: "LOCAL_ARCHIVE_RESEARCH",
      provenance: "SINGLE_SOURCE_ARCHIVE",
      productionConsensusEligible: false,
      recordCount: 2,
      resultCount: 54,
      dateRange: { startInclusive: "2026-12-01", endInclusive: "2026-12-02" },
    });
    expect(result.records.map((r) => r.drawDate)).toEqual([
      "2026-12-01",
      "2026-12-02",
    ]);
    expect(result.records[0]?.projectedResults).toHaveLength(27);
    expect(result.contentHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(Object.isFrozen(result.records[0]?.results.g7)).toBe(true);
    (later.results.g7 as string[])[0] = "99";
    expect(result.records[1]?.results.g7[0]).toBe("07");
  });
  it("retains original tier-width values independently of canonical values", async () => {
    const r = makeRecord("2026-12-03");
    (r.originalResults.g7 as string[])[0] = "00007";
    (
      r.projectedResults as Array<{
        resultId: string;
        tierId: "g7";
        ordinal: number;
        value: string;
      }>
    )[23] = { resultId: "g7-1", tierId: "g7", ordinal: 1, value: "07" };
    const result = await createXSMBArchiveResearchDataset(input([r]));
    expect(result.records[0]?.originalResults.g7[0]).toBe("00007");
    expect(result.records[0]?.results.g7[0]).toBe("07");
  });
  it("rejects empty IDs, malformed hashes and empty datasets", async () => {
    await expect(
      createXSMBArchiveResearchDataset({
        ...input([makeRecord("2026-12-01")]),
        datasetId: " ",
      }),
    ).rejects.toThrow(/datasetId/);
    await expect(
      createXSMBArchiveResearchDataset({
        ...input([makeRecord("2026-12-01")]),
        manifestHash: "sha256:bad",
      }),
    ).rejects.toThrow(/manifestHash/);
    await expect(createXSMBArchiveResearchDataset(input([]))).rejects.toThrow(
      /at least one record/,
    );
  });
  it("rejects invalid source schemes and mismatched origins", async () => {
    await expect(
      createXSMBArchiveResearchDataset({
        ...input([makeRecord("2026-12-01")]),
        source: { ...source, sourceUrl: "http://api.xosovnm.net" },
      }),
    ).rejects.toThrow(/do not match|https/i);
    await expect(
      createXSMBArchiveResearchDataset({
        ...input([makeRecord("2026-12-01")]),
        source: { ...source, upstreamOriginId: "https://other.example" },
      }),
    ).rejects.toThrow(/do not match/);
  });
  it("rejects impossible dates and duplicate draw identities or dates", async () => {
    await expect(
      createXSMBArchiveResearchDataset(input([makeRecord("2026-02-30")])),
    ).rejects.toThrow(/invalid draw date/i);
    await expect(
      createXSMBArchiveResearchDataset(
        input([
          makeRecord("2026-12-01", "same"),
          makeRecord("2026-12-02", "same"),
        ]),
      ),
    ).rejects.toThrow(/duplicate drawId/i);
    await expect(
      createXSMBArchiveResearchDataset(
        input([makeRecord("2026-12-01", "a"), makeRecord("2026-12-01", "b")]),
      ),
    ).rejects.toThrow(/duplicate draw date/i);
  });
  it("rejects malformed tier shape and cardinality", async () => {
    const missing = makeRecord("2026-12-01");
    delete (missing.results as unknown as Record<string, unknown>).g7;
    await expect(
      createXSMBArchiveResearchDataset(input([missing])),
    ).rejects.toThrow(/exactly the eight/i);
    const badCount = makeRecord("2026-12-02");
    (badCount.results as unknown as Record<string, string[]>).g2 = ["12345"];
    await expect(
      createXSMBArchiveResearchDataset(input([badCount])),
    ).rejects.toThrow(/g2.*cardinality/i);
    const badValue = makeRecord("2026-12-03");
    (badValue.results as unknown as Record<string, string[]>).g7 = [
      "07",
      "3x",
      "12",
      "45",
    ];
    await expect(
      createXSMBArchiveResearchDataset(input([badValue])),
    ).rejects.toThrow(/g7.*cardinality/i);
  });
  it("rejects manifest date or source evidence mismatches", async () => {
    const wrongDate = makeRecord("2026-12-01");
    (wrongDate.manifest as { drawDate: string }).drawDate = "2026-12-02";
    await expect(
      createXSMBArchiveResearchDataset(input([wrongDate])),
    ).rejects.toThrow(/draw date/i);
    const wrongOrigin = makeRecord("2026-12-03");
    (wrongOrigin.manifest as { upstreamOriginId: string }).upstreamOriginId =
      "https://other.example";
    await expect(
      createXSMBArchiveResearchDataset(input([wrongOrigin])),
    ).rejects.toThrow(/source fields/i);
  });
  it("rejects projected results that do not match tier order and values", async () => {
    const bad = makeRecord("2026-12-01");
    (
      bad.projectedResults as Array<{
        resultId: string;
        tierId: string;
        ordinal: number;
        value: string;
      }>
    )[0] = { resultId: "g1-1", tierId: "g1", ordinal: 1, value: "24081" };
    await expect(
      createXSMBArchiveResearchDataset(input([bad])),
    ).rejects.toThrow(/projected result does not match/i);
    const short = makeRecord("2026-12-02");
    (short.projectedResults as unknown[]).pop();
    await expect(
      createXSMBArchiveResearchDataset(input([short])),
    ).rejects.toThrow(/27 projected results/i);
  });
});
