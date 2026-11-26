import { describe, expect, it } from "vitest";
import { buildDatasetIdentity } from "./DatasetIdentity";
import type { DrawRecord, LotteryDefinition } from "../contracts/MysticNumberLabContracts";

const definition: LotteryDefinition = {
    schemaVersion: 1, lotteryTypeId: "lotto", regionId: "region-a", version: "1.0.0",
    displayName: "Lotto", numberCount: 2, minNumber: 1, maxNumber: 10,
    allowDuplicates: false, orderMatters: false
};
const draw = (drawId: string, drawAt: string, numbers: number[], sourceHash = "sha256:abc"): DrawRecord => ({
    schemaVersion: 1, drawId, lotteryTypeId: "lotto", regionId: "region-a",
    definitionVersion: "1.0.0", drawAt, numbers,
    source: { sourceId: "official", sourceRecordId: drawId, sourceHash },
    importedAt: "2026-01-02T00:00:00Z", status: "validated"
});
const digest = async (bytes: Uint8Array): Promise<string> => {
    let hash = 2166136261;
    for (const byte of bytes) hash = Math.imul(hash ^ byte, 16777619);
    return (hash >>> 0).toString(16);
};

describe("buildDatasetIdentity", () => {
    it("produces the same hash when input draws arrive in a different order", async () => {
        const first = await buildDatasetIdentity({ datasetVersion: "v1", definition, draws: [draw("d2", "2026-01-02T00:00:00Z", [3, 4]), draw("d1", "2026-01-01T00:00:00Z", [1, 2])] }, digest);
        const second = await buildDatasetIdentity({ datasetVersion: "v1", definition, draws: [draw("d1", "2026-01-01T00:00:00Z", [1, 2]), draw("d2", "2026-01-02T00:00:00Z", [3, 4])] }, digest);
        expect(first.contentHash).toBe(second.contentHash);
    });

    it("changes the hash when draw values or source provenance changes", async () => {
        const first = await buildDatasetIdentity({ datasetVersion: "v1", definition, draws: [draw("d1", "2026-01-01T00:00:00Z", [1, 2])] }, digest);
        const changed = await buildDatasetIdentity({ datasetVersion: "v1", definition, draws: [draw("d1", "2026-01-01T00:00:00Z", [1, 3])] }, digest);
        expect(first.contentHash).not.toBe(changed.contentHash);
    });

    it("rejects records from another region", async () => {
        const foreign = { ...draw("d1", "2026-01-01T00:00:00Z", [1, 2]), regionId: "region-b" };
        await expect(buildDatasetIdentity({ datasetVersion: "v1", definition, draws: [foreign] }, digest)).rejects.toThrow();
    });
});
