import { describe, expect, it } from "vitest";

import {
  qualifyDemandCandidate,
} from "./DemandCandidateQualification";

import type {
  DemandCandidate,
} from "./DemandCandidate";

describe("DemandCandidateQualification", () => {
  it("forms a CouncilWorkIntent from a semantically sufficient candidate", () => {
    const candidate: DemandCandidate = {
      candidateId: "candidate-qualification-001",
      issue: "missing-runtime-evidence",
      target: "CouncilRuntime",
      provenance: "StrategicRuntime",
      evidencePath: "runtime://council",
      objective: "verify-runtime-evidence",
      question:
        "What runtime evidence is currently available for CouncilRuntime?",
      checkpoint: "MCK-DEMAND-QUALIFICATION-001",
    };

    expect(qualifyDemandCandidate(candidate)).toEqual({
      status: "FORM",
      intent: {
        intentId: "candidate-qualification-001",
        requester: "StrategicRuntime",
        objective: "verify-runtime-evidence",
        question:
          "What runtime evidence is currently available for CouncilRuntime?",
        checkpoint: "MCK-DEMAND-QUALIFICATION-001",
        resource: "runtime://council",
      },
    });
  });

  it("waits when the candidate lacks sufficient semantics", () => {
    const candidate: DemandCandidate = {
      candidateId: "candidate-qualification-002",
      issue: "",
      target: "CouncilRuntime",
      provenance: "StrategicRuntime",
      evidencePath: "runtime://council",
      objective: "verify-runtime-evidence",
      question:
        "What runtime evidence is currently available for CouncilRuntime?",
      checkpoint: "MCK-DEMAND-QUALIFICATION-002",
    };

    expect(qualifyDemandCandidate(candidate)).toEqual({
      status: "WAIT",
      reason: "INSUFFICIENT_DEMAND_SEMANTICS",
    });
  });
});
