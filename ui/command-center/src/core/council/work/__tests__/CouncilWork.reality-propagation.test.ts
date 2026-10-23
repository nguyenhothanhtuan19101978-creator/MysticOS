import { describe, expect, it } from "vitest";

import type {
  CouncilDailyWorkRequest,
  CouncilDailyWorkResponse,
} from "../../../bicanh/consultation/daily/CouncilDailyWorkContract";
import {
  CouncilBicanhRealityInspectionInvocation,
} from "../../../bicanh/consultation/reality/CouncilBicanhRealityInspectionInvocation";
import {
  CouncilWorkContinuationExecutor,
} from "../CouncilWorkContinuationExecutor";
import { CouncilWorkLoop } from "../CouncilWorkLoop";
import {
  createTestCouncilRealityInspectionProvider,
} from "../../../bicanh/evidence/verification/__tests__/createTestRealityProofVerificationProvider";
import { createTestSecurityContext } from "../../../security/context/__tests__/createTestSecurityContext";

describe("Council Work Reality propagation", () => {
  it("carries INSPECT-REALITY report into the next Council Work iteration", async () => {
    const dailyWork = {
      async invoke(
        request: CouncilDailyWorkRequest,
      ): Promise<CouncilDailyWorkResponse> {
        const isInspectionIteration =
          request.realityInspection !== undefined &&
          request.realityInspection !== null;

        return {
          kind: "COUNCIL_DAILY_WORK",
          workId: request.workId,
          objective: request.objective,
          checkpoint: request.checkpoint,
          capturedAt: new Date().toISOString(),
          authority: {
  authoritative: true,
  state: "AUTHORITATIVE",
  complete: true,
  available: true,
  reasons: ["BICANH_EVIDENCE_AUTHORITATIVE"],
},

decisionContext: {
  kind: "COUNCIL_DECISION_CONTEXT",
  evidence: {
    kind: "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",
    requester: request.requester,
    workId: request.workId,
    objective: request.objective,
    checkpoint: request.checkpoint,
    resource: request.resource ?? "TEST-REALITY-RESOURCE",
    assessment: "OBSERVED",
    severity: "INFO",
    question: request.question,
    decisionReady: true,
    realityDiagnostics: {
      runtimeRendering: true,
      runtimeOnline: true,
      runtimeHealthErrors: [],
      runtimeHealthWarnings: [],
    },
    dashboardSnapshot: null,
    fileEvidenceContent: null,
    createdAt: new Date().toISOString(),
  },
  realityInspection: request.realityInspection ?? null,
  realityInspectionAvailable:
    request.realityInspection != null,
  decisionReady: true,
  createdAt: new Date().toISOString(),
},
          reality: {
            assessment: "OBSERVED",
            severity: "INFO",
            decisionReady: true,
            evidenceAvailable: true,
            inspection: request.realityInspection ?? null,
          },
          changes: { items: [] },
          decisions: { items: [] },
          risks: { items: [] },
          nextWork: isInspectionIteration
            ? []
            : [
                {
                  id: `${request.workId}:INSPECT-REALITY`,
                  title: "Inspect Reality",
                  reason: "Exercise the Reality propagation contract.",
                  priority: "HIGH",
                  evidenceBasis: ["TEST_FIXTURE"],
                  decisionRequired: false,
                },
              ],
          evidenceContent: null,
          evidenceSnapshot: null,
          fileEvidenceContent: "",
          evidenceAvailable: true,
        };
      },
    };

    const inspectionInvocation = new CouncilBicanhRealityInspectionInvocation(
      createTestCouncilRealityInspectionProvider(),
    );

    const testCouncilWorkLoop = new CouncilWorkLoop(
      dailyWork as never,
      undefined,
      new CouncilWorkContinuationExecutor(inspectionInvocation),
    );

    const result = await testCouncilWorkLoop.invoke({
      requester: "COUNCIL-REALITY-PROPAGATION-TEST",
      workId: "MCK-BI-CANH-COUNCIL-WORK-REALITY-PROPAGATION-001",
      objective: "Verify Reality inspection becomes usable Council context.",
      question:
        "Can Council use the Reality inspection result in the next work iteration?",
      checkpoint: "MCK-BI-CANH-CONSULTATION-014.5",
      resource:
        "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",
      maxIterations: 2,
      securityContext: createTestSecurityContext(),
    });

    expect(result.status).toBe("COMPLETED");
    expect(result.iterations).toHaveLength(2);

    const first = result.iterations[0];
    const second = result.iterations[1];

    expect(first).toBeDefined();
    expect(first.continuation?.action).toBe("INSPECT-REALITY");

    expect(second).toBeDefined();
    expect(second.request.realityInspection).toBeDefined();
    expect(second.request.realityInspection?.status).toBe("PASS");
    expect(second.response.reality.inspection).not.toBeNull();
    expect(second.response.reality.inspection?.status).toBe("PASS");
  }, 10000);
});
