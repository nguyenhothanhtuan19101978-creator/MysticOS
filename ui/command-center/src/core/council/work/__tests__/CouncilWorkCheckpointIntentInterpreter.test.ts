import { describe, expect, it } from "vitest";

import type { CouncilWorkCheckpoint } from "../CouncilWorkCheckpointContract";
import { CouncilWorkCheckpointIntentInterpreter } from "../CouncilWorkCheckpointIntentInterpreter";

function createCheckpoint(
  phase: CouncilWorkCheckpoint["phase"] = "CONTINUATION_PENDING",
): CouncilWorkCheckpoint {
  const capturedAt = new Date().toISOString();

  return {
    schemaVersion: 1,
    rootWorkId: "ROOT-WORK-019",
    workId: "ROOT-WORK-019/inspect-reality",
    phase,
    request: {
      requester: "COUNCIL-CHECKPOINT-RECOVERY",
      workId: "ROOT-WORK-019/inspect-reality",
      objective: "Inspect the incomplete Reality state",
      question: "What evidence is needed to complete this assessment?",
      checkpoint: "MCK-BI-CANH-CONSULTATION-019",
      resource: "http://localhost:5173/evidence/checkpoint.txt",
      realityInspection: null,
    },
    result:
      phase === "RUNNING"
        ? null
        : {
            kind: "COUNCIL_DAILY_WORK_CHECKPOINT_RESULT",
            checkpoint: "MCK-BI-CANH-CONSULTATION-019",
            capturedAt,
            assessment: "OBSERVED",
            severity: "INFO",
            decisionReady: true,
            evidenceAvailable: true,
            authority: {
              state: "AUTHORITATIVE",
              authoritative: true,
              complete: true,
              available: true,
              reasons: ["BICANH_EVIDENCE_AUTHORITATIVE"],
            },
            evidenceProvenance: {
              kind: "COUNCIL_WORK_CHECKPOINT_EVIDENCE_PROVENANCE",
              resource: "http://localhost:5173/evidence/checkpoint.txt",
              checkpoint: "MCK-BI-CANH-CONSULTATION-019",
              capturedAt,
              authorityReasons: ["BICANH_EVIDENCE_AUTHORITATIVE"],
            },
            changes: [],
            decisions: [],
            risks: [],
            nextWork: [
              {
                id: "MCK-BI-CANH-CONSULTATION-019:INSPECT-REALITY",
                title: "Inspect Reality",
                reason: "Reality continuation has not yet completed.",
                priority: "HIGH",
                evidenceBasis: ["source-work:ROOT-WORK-019"],
                decisionRequired: false,
              },
            ],
          },
    updatedAt: capturedAt,
  };
}

describe("CouncilWorkCheckpointIntentInterpreter", () => {
  it("forms an existing Council intent from a valid pending checkpoint", () => {
    const interpreter = new CouncilWorkCheckpointIntentInterpreter();

    expect(interpreter.interpret(createCheckpoint())).toEqual({
      status: "RESUME",
      reason: "VALID_PENDING_CHECKPOINT",
      intent: {
        intentId: "ROOT-WORK-019/inspect-reality",
        requester: "COUNCIL-CHECKPOINT-RECOVERY",
        objective: "Inspect the incomplete Reality state",
        question: "What evidence is needed to complete this assessment?",
        checkpoint: "MCK-BI-CANH-CONSULTATION-019",
        resource: "http://localhost:5173/evidence/checkpoint.txt",
        resumeRootWorkId: "ROOT-WORK-019",
      },
    });
  });

  it("allows replay of an interrupted request that has not produced a result yet", () => {
    const interpreter = new CouncilWorkCheckpointIntentInterpreter();
    const checkpoint = createCheckpoint("RUNNING");

    expect(interpreter.interpret(checkpoint)).toMatchObject({
      status: "RESUME",
      intent: {
        intentId: checkpoint.request.workId,
        objective: checkpoint.request.objective,
        question: checkpoint.request.question,
        checkpoint: checkpoint.request.checkpoint,
      },
    });
  });

  it("does not resume completed work", () => {
    const interpreter = new CouncilWorkCheckpointIntentInterpreter();

    expect(interpreter.interpret(createCheckpoint("COMPLETED"))).toEqual({
      status: "WAIT",
      reason: "CHECKPOINT_NOT_PENDING",
    });
  });

  it("fails closed when required request semantics are missing", () => {
    const interpreter = new CouncilWorkCheckpointIntentInterpreter();
    const checkpoint = createCheckpoint();
    const invalid = {
      ...checkpoint,
      request: {
        ...checkpoint.request,
        question: "   ",
      },
    };

    expect(interpreter.interpret(invalid as CouncilWorkCheckpoint)).toEqual({
      status: "WAIT",
      reason: "CHECKPOINT_SEMANTICS_INCOMPLETE",
    });
  });

  it("fails closed when a checkpoint escapes its root work lineage", () => {
    const interpreter = new CouncilWorkCheckpointIntentInterpreter();
    const checkpoint = createCheckpoint();
    const invalid = {
      ...checkpoint,
      rootWorkId: "UNRELATED-ROOT",
    };

    expect(interpreter.interpret(invalid as CouncilWorkCheckpoint)).toEqual({
      status: "WAIT",
      reason: "CHECKPOINT_SEMANTICS_INCOMPLETE",
    });
  });

  it("fails closed when persisted request contains credentials or raw inspection", () => {
    const interpreter = new CouncilWorkCheckpointIntentInterpreter();
    const checkpoint = createCheckpoint();
    const unsafe = {
      ...checkpoint,
      request: {
        ...checkpoint.request,
        securityContext: {
          status: "VALID",
          authentication: { status: "AUTHENTICATED" },
        },
        realityInspection: {
          status: "PASS",
          observations: [
            { visibleText: "Do not replay persisted observation" },
          ],
        },
      },
    };

    expect(
      interpreter.interpret(unsafe as unknown as CouncilWorkCheckpoint),
    ).toEqual({
      status: "WAIT",
      reason: "CHECKPOINT_SEMANTICS_INCOMPLETE",
    });
  });

  it("does not form continuation intent without authoritative evidence metadata", () => {
    const interpreter = new CouncilWorkCheckpointIntentInterpreter();
    const checkpoint = createCheckpoint();
    const invalid = {
      ...checkpoint,
      result: {
        ...checkpoint.result!,
        authority: {
          ...checkpoint.result!.authority,
          authoritative: false,
        },
      },
    };

    expect(interpreter.interpret(invalid as CouncilWorkCheckpoint)).toEqual({
      status: "WAIT",
      reason: "CHECKPOINT_RESULT_NOT_AUTHORITATIVE",
    });
  });
});
