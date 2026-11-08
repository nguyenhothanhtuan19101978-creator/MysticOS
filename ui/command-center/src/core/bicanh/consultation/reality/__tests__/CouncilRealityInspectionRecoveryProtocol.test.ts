import { describe, expect, it } from "vitest";

import {
  assessCouncilRealityInspectionRecovery,
} from "../CouncilRealityInspectionRecoveryProtocol";

describe("CouncilRealityInspectionRecoveryProtocol", () => {
  it("permits starting with the same identity only when no reservation exists", () => {
    expect(assessCouncilRealityInspectionRecovery({ status: "NOT_FOUND" })).toEqual({
      decision: "NO_PRIOR_OPERATION",
      permittedAction: "START_WITH_SAME_OPERATION_ID",
      requiresHumanReview: false,
    });
  });

  it("directs completed operations to committed-result replay", () => {
    expect(assessCouncilRealityInspectionRecovery({
      status: "COMPLETED",
      createdAt: "2026-11-08T10:00:00.000Z",
      completedAt: "2026-11-08T10:00:05.000Z",
    })).toEqual({
      decision: "COMMITTED_RESULT_AVAILABLE",
      permittedAction: "REPLAY_COMMITTED_RESULT",
      requiresHumanReview: false,
    });
  });

  it("always stops and requires investigation for an uncertain in-progress outcome", () => {
    const createdAt = "2026-11-08T10:00:00.000Z";
    const assessment = assessCouncilRealityInspectionRecovery({
      status: "IN_PROGRESS",
      createdAt,
    });

    expect(assessment).toMatchObject({
      decision: "UNKNOWN_EFFECT_OUTCOME",
      permittedAction: "STOP_AND_INVESTIGATE",
      requiresHumanReview: true,
      createdAt,
    });
    expect(assessment).toHaveProperty("reason");
    expect(JSON.stringify(assessment)).not.toContain("artifact");
    expect(JSON.stringify(assessment)).not.toContain("url");
  });

  it("does not expose any reset, delete, or recapture action", () => {
    const assessment = assessCouncilRealityInspectionRecovery({
      status: "IN_PROGRESS",
      createdAt: "2026-11-08T10:00:00.000Z",
    });

    expect(Object.keys(assessment)).not.toContain("reset");
    expect(Object.keys(assessment)).not.toContain("delete");
    expect(Object.keys(assessment)).not.toContain("recapture");
    expect(assessment.permittedAction).toBe("STOP_AND_INVESTIGATE");
  });
});
