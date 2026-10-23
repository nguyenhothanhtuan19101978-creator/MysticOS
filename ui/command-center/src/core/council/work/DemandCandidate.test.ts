import { describe, expect, it } from "vitest";

import {
  createDemandCandidate,
} from "./DemandCandidate";

describe("DemandCandidate", () => {
  it("creates a production demand candidate with complete semantics", () => {
    const candidate = createDemandCandidate({
      candidateId: "candidate-test-001",
      issue: "missing-runtime-evidence",
      target: "CouncilRuntime",
      provenance: "StrategicRuntime",
      evidencePath: "runtime://council",
      objective: "verify-runtime-evidence",
      question:
        "What runtime evidence is currently available for CouncilRuntime?",
      checkpoint: "MCK-DEMAND-CANDIDATE-001",
    });

    expect(candidate).toEqual({
      candidateId: "candidate-test-001",
      issue: "missing-runtime-evidence",
      target: "CouncilRuntime",
      provenance: "StrategicRuntime",
      evidencePath: "runtime://council",
      objective: "verify-runtime-evidence",
      question:
        "What runtime evidence is currently available for CouncilRuntime?",
      checkpoint: "MCK-DEMAND-CANDIDATE-001",
    });
  });
});
