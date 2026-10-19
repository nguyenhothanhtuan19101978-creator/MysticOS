import { describe, expect, it } from "vitest";
import type { RealityEvidence } from "./RealityEvidenceContract.js";

describe("RealityEvidenceContract", () => {
  it("composes screenshot, content, and runtime evidence", () => {
    const evidence = {
      kind: "REALITY_EVIDENCE" as const,
      capturedAt: new Date().toISOString(),

      screenshot: {} as RealityEvidence["screenshot"],
      content: {} as RealityEvidence["content"],
      runtime: {} as RealityEvidence["runtime"],
    };

    expect(evidence.kind).toBe("REALITY_EVIDENCE");
    expect(evidence.screenshot).toBeDefined();
    expect(evidence.content).toBeDefined();
    expect(evidence.runtime).toBeDefined();
  });
});
