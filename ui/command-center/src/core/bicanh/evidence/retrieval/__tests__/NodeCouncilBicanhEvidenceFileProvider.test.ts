import { describe, expect, it } from "vitest";

import { NodeCouncilBicanhEvidenceFileProvider } from "../NodeCouncilBicanhEvidenceFileProvider";

describe("NodeCouncilBicanhEvidenceFileProvider", () => {
  it("resolves catalog-relative public evidence resources", async () => {
    const provider = new NodeCouncilBicanhEvidenceFileProvider();

    const result = await provider.capture(
      "evidence/MCK-BI-CANH-CONSULTATION-RESOURCE-001.txt",
    );

    expect(result.available).toBe(true);
    expect(result.content).toContain("COUNCIL_CUSTOM_RESOURCE_SENTINEL_001");
  });
});
