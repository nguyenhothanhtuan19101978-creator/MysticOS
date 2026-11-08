import { describe, expect, it } from "vitest";
import { CouncilWorkingMemoryRuntime } from "../CouncilWorkingMemoryRuntime";

describe("CouncilWorkingMemoryRuntime", () => {
  it("deduplicates a replayed finding for the same work identity", () => {
    const runtime = new CouncilWorkingMemoryRuntime();
    const finding = {
      kind: "COUNCIL_BICANH_EVIDENCE_FINDING" as const,
      checkpoint: "MCK-BI-CANH-CONSULTATION-014",
      workId: "WORK-MEMORY-IDEMPOTENCY-001",
      assessment: "OBSERVED" as const,
      severity: "INFO" as const,
      evidenceAvailable: true,
      contentAvailable: true,
      runtimeAvailable: true,
      manifestComplete: true,
      fileEvidenceContent: null,
      runtimeSource: "browser",
      runtimeRendering: true,
      runtimeOnline: true,
      runtimeHealthErrors: [],
      runtimeHealthWarnings: [],
      capturedAt: "2026-11-08T00:00:00.000Z",
      finding: "Evidence Bundle observed successfully",
      recommendation: "Continue Council consultation",
    };

    runtime.recordFinding(finding);
    runtime.recordFinding(finding);

    const memory = runtime.recall();
    expect(memory).toHaveLength(1);
    expect(memory[0].assessment).toBe("OBSERVED");
    expect(memory[0].id).toBe(
      "council-evidence:WORK-MEMORY-IDEMPOTENCY-001:MCK-BI-CANH-CONSULTATION-014",
    );
  });
});
