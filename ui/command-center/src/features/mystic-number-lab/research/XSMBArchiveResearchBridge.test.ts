import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webcrypto } from "node:crypto";
import { deserialize, serialize } from "node:v8";
import { TextEncoder } from "node:util";
const clone = <T>(value: T): T => deserialize(serialize(value)) as T;
import {
  buildXSMBArchiveResearchBridge,
  XSMB_ARCHIVE_HMM_STATUS,
} from "./XSMBArchiveResearchBridge.js";
import {
  createXSMBArchiveResearchDataset,
  XSMB_ARCHIVE_RESEARCH_TIER_IDS,
  type XSMBArchiveResearchRecord,
  type XSMBArchiveTierResults,
} from "./XSMBArchiveResearchDataset.js";
const tiers: XSMBArchiveTierResults = {
  db: ["91568"],
  g1: ["24081"],
  g2: ["107", "212"],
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
function makeRecord(day: number): XSMBArchiveResearchRecord {
  const date = "2026-12-" + String(day).padStart(2, "0");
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
    drawId: "xsmb-" + date,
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
async function dataset(count: number) {
  return createXSMBArchiveResearchDataset({
    datasetId: "xsmb-bridge-test",
    source,
    manifestHash: hash("f"),
    records: Array.from({ length: count }, (_, i) =>
      makeRecord(i + 1),
    ).reverse(),
  });
}
describe("XSMBArchiveResearchBridge", () => {
  beforeEach(() => {
    vi.stubGlobal("crypto", webcrypto);
    vi.stubGlobal("TextEncoder", TextEncoder);
  });
  afterEach(() => vi.unstubAllGlobals());
  it("creates chronological per-position MSSA streams and tier-isolated G2-G7 graphs", async () => {
    const result = await buildXSMBArchiveResearchBridge(await dataset(8));
    expect(result).toMatchObject({
      provenance: "SINGLE_SOURCE_ARCHIVE",
      productionConsensusEligible: false,
      recordCount: 8,
      resultCount: 216,
    });
    expect(result.tierResults.map((t) => t.tierId)).toEqual([
      "db",
      "g1",
      "g2",
      "g3",
      "g4",
      "g5",
      "g6",
      "g7",
    ]);
    const db = result.tierResults.find((t) => t.tierId === "db")!;
    expect(db.positionResults[0]?.mssaStatus).toBe("COMPLETED");
    expect(db.positionResults[0]?.mssa?.observationCount).toBe(8);
    expect(db.cooccurrenceGraph).toBeNull();
    const g2 = result.tierResults.find((t) => t.tierId === "g2")!;
    expect(g2.positionResults).toHaveLength(2);
    expect(g2.positionResults[0]?.series.observations[0]).toMatchObject({
      sequenceIndex: 0,
      drawDate: "2026-12-01",
      withinDrawPosition: 1,
      archiveValue: "107",
      value: "07",
    });
    expect(g2.positionResults[0]?.series.values).toEqual(Array(8).fill("07"));
    expect(g2.cooccurrenceGraph?.eligibleDrawCount).toBe(8);
    expect(g2.cooccurrenceGraph?.edgeWeightDenominator).toBe(8);
    expect(g2.cooccurrenceGraph?.edges).toContainEqual({
      source: "07",
      target: "12",
      weight: 8,
      normalizedWeight: 1,
    });
    for (const tier of result.tierResults.filter((t) =>
      ["g2", "g3", "g4", "g5", "g6", "g7"].includes(t.tierId),
    )) {
      expect(tier.cooccurrenceGraph).not.toBeNull();
      expect(tier.cooccurrenceGraph?.scopeId).toBe(
        "LOCAL_ARCHIVE:xosovnm-xsmb-archive:" + tier.tierId,
      );
    }
    expect(
      result.tierResults.find((t) => t.tierId === "g1")?.cooccurrenceGraph,
    ).toBeNull();
  });
  it("does not run MSSA below eight observations but keeps eligible graph analysis", async () => {
    const g2 = (
      await buildXSMBArchiveResearchBridge(await dataset(2))
    ).tierResults.find((t) => t.tierId === "g2")!;
    expect(
      g2.positionResults.every(
        (p) =>
          p.mssa === null &&
          p.mssaStatus === "NOT_RUN_INSUFFICIENT_OBSERVATIONS",
      ),
    ).toBe(true);
    expect(g2.cooccurrenceGraph?.eligibleDrawCount).toBe(2);
  });
  it("keeps HMM unavailable and Production Consensus blocked", async () => {
    const result = await buildXSMBArchiveResearchBridge(await dataset(2));
    expect(result.hmm.status).toBe(XSMB_ARCHIVE_HMM_STATUS);
    expect(result.hmm.status).toBe("NOT_RUN_REGISTRY_UNAVAILABLE");
    expect(result.hmm.reason).toMatch(/parameter registry/i);
    expect(result.productionConsensusEligible).toBe(false);
    expect(
      result.limitations.some((x) =>
        /not independent-source consensus/i.test(x),
      ),
    ).toBe(true);
  });
  it("rejects content-hash tampering before research", async () => {
    const damaged = clone(await dataset(2));
    (damaged.records[0]!.results.g7 as string[])[0] = "99";
    (damaged.records[0]!.projectedResults[23] as { value: string }).value =
      "99";
    await expect(buildXSMBArchiveResearchBridge(damaged)).rejects.toThrow(
      /content hash verification failed/i,
    );
  });
  it("rejects projected-result tampering even if the outer content hash is unchanged", async () => {
    const damaged = structuredClone(await dataset(2));
    (damaged.records[0]!.projectedResults[0] as { value: string }).value = "00";
    await expect(buildXSMBArchiveResearchBridge(damaged)).rejects.toThrow(
      /projected result does not match/i,
    );
  });
});
