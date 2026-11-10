import { describe, expect, it } from "vitest";
import type { DemandCandidate } from "./DemandCandidate";

import type {
  StrategicAwarenessSurface,
} from "../../world/constitution/StrategicAwarenessSurfaceContract";

import {
  ProductionDemandFormationBoundary,
} from "./ProductionDemandFormationBoundary";

import type {
  CouncilWorkIntent,
  CouncilWorkIntentSource,
} from "./CouncilWorkIntentSource";

class RecordingIntentQueue
  implements CouncilWorkIntentSource
{
  readonly published: CouncilWorkIntent[] = [];

  publish(intent: CouncilWorkIntent): boolean {
    this.published.push(intent);
    return true;
  }

  async getNextIntent(): Promise<CouncilWorkIntent | null> {
    return this.published.shift() ?? null;
  }
}

describe("Council Production Demand Formation", () => {
  it("waits when strategic awareness does not contain sufficient demand semantics", () => {
    const surface: StrategicAwarenessSurface = {
      surfaceId: "surface-test-001",
      timestamp: 1,
      awarenessLevel: "ACTIVE",
      health: "HEALTHY",
      metrics: [],
      signals: [
        {
          signalId: "signal-test-001",
          source: "StrategicPlanningWorldStateProjection",
          level: "ACTIVE",
          message: "Strategic planning awareness projection updated.",
          timestamp: 1,
        },
      ],
    };

    const formation = new ProductionDemandFormationBoundary();

    expect(formation.form(surface)).toEqual({
      status: "WAIT",
      reason: "INSUFFICIENT_DEMAND_SEMANTICS",
    });
  });

  it("forms a CouncilWorkIntent only when the signal carries complete demand semantics", () => {
    const surface: StrategicAwarenessSurface = {
      surfaceId: "surface-test-002",
      timestamp: 2,
      awarenessLevel: "CRITICAL",
      health: "WARNING",
      metrics: [],
      signals: [
        {
          signalId: "demand-test-002",
          source: "StrategicRuntime",
          level: "CRITICAL",
          message:
            "issue=missing-runtime-evidence; target=CouncilRuntime; provenance=StrategicRuntime; evidencePath=runtime://council; objective=verify-runtime-evidence; question=What runtime evidence is currently available for CouncilRuntime?; checkpoint=MCK-DEMAND-TEST-002",
          timestamp: 2,
        },
      ],
    };

    const formation = new ProductionDemandFormationBoundary();

    expect(formation.form(surface)).toEqual({
      status: "FORM",
      intent: {
        intentId: "demand-test-002",
        requester: "StrategicRuntime",
        objective: "verify-runtime-evidence",
        question:
          "What runtime evidence is currently available for CouncilRuntime?",
        checkpoint: "MCK-DEMAND-TEST-002",
        resource: "runtime://council",
      },
    });
  });

  it("publishes only a qualified CouncilWorkIntent into the provided queue", () => {
    const surface: StrategicAwarenessSurface = {
      surfaceId: "surface-test-003",
      timestamp: 3,
      awarenessLevel: "CRITICAL",
      health: "WARNING",
      metrics: [],
      signals: [
        {
          signalId: "demand-test-003",
          source: "StrategicRuntime",
          level: "CRITICAL",
          message:
            "issue=missing-runtime-evidence; target=CouncilRuntime; provenance=StrategicRuntime; evidencePath=runtime://council; objective=verify-runtime-evidence; question=What runtime evidence is currently available for CouncilRuntime?; checkpoint=MCK-DEMAND-TEST-003",
          timestamp: 3,
        },
      ],
    };

    const queue = new RecordingIntentQueue();
    const formation = new ProductionDemandFormationBoundary();

    formation.submit(surface, queue);

    expect(queue.published).toEqual([
      {
        intentId: "demand-test-003",
        requester: "StrategicRuntime",
        objective: "verify-runtime-evidence",
        question:
          "What runtime evidence is currently available for CouncilRuntime?",
        checkpoint: "MCK-DEMAND-TEST-003",
        resource: "runtime://council",
      },
    ]);
  });

  it("does not publish when demand semantics are insufficient", () => {
    const surface: StrategicAwarenessSurface = {
      surfaceId: "surface-test-004",
      timestamp: 4,
      awarenessLevel: "ACTIVE",
      health: "HEALTHY",
      metrics: [],
      signals: [
        {
          signalId: "weak-demand-test-004",
          source: "StrategicRuntime",
          level: "ACTIVE",
          message:
            "Strategic planning awareness projection updated.",
          timestamp: 4,
        },
      ],
    };

    const queue = new RecordingIntentQueue();
    const formation = new ProductionDemandFormationBoundary();

    const result = formation.submit(surface, queue);

    expect(result).toEqual({
      status: "WAIT",
      reason: "INSUFFICIENT_DEMAND_SEMANTICS",
    });

    expect(queue.published).toEqual([]);
  });

  it("forms and publishes a qualified DemandCandidate without parsing a surface message", () => {
    const candidate: DemandCandidate = {
      candidateId: "candidate-boundary-001",
      issue: "missing-runtime-evidence",
      target: "CouncilRuntime",
      provenance: "StrategicRuntime",
      evidencePath: "runtime://council",
      objective: "verify-runtime-evidence",
      question:
        "What runtime evidence is currently available for CouncilRuntime?",
      checkpoint: "MCK-DEMAND-BOUNDARY-001",
    };

    const queue = new RecordingIntentQueue();
    const boundary = new ProductionDemandFormationBoundary();

    const result = boundary.submitCandidate(candidate, queue);

    expect(result).toEqual({
      status: "FORM",
      intent: {
        intentId: "candidate-boundary-001",
        requester: "StrategicRuntime",
        objective: "verify-runtime-evidence",
        question:
          "What runtime evidence is currently available for CouncilRuntime?",
        checkpoint: "MCK-DEMAND-BOUNDARY-001",
        resource: "runtime://council",
      },
    });

    expect(queue.published).toHaveLength(1);
  });

  it("suppresses the same DemandCandidate from being published twice", () => {
    const candidate: DemandCandidate = {
      candidateId: "candidate-boundary-duplicate-001",
      issue: "missing-runtime-evidence",
      target: "CouncilRuntime",
      provenance: "StrategicRuntime",
      evidencePath: "runtime://council",
      objective: "verify-runtime-evidence",
      question:
        "What runtime evidence is currently available for CouncilRuntime?",
      checkpoint: "MCK-DEMAND-DUPLICATE-001",
    };

    const queue = new RecordingIntentQueue();
    const boundary = new ProductionDemandFormationBoundary();

    const firstResult = boundary.submitCandidate(candidate, queue);
    const secondResult = boundary.submitCandidate(candidate, queue);

    expect(firstResult).toEqual({
      status: "FORM",
      intent: {
        intentId: "candidate-boundary-duplicate-001",
        requester: "StrategicRuntime",
        objective: "verify-runtime-evidence",
        question:
          "What runtime evidence is currently available for CouncilRuntime?",
        checkpoint: "MCK-DEMAND-DUPLICATE-001",
        resource: "runtime://council",
      },
    });

    expect(secondResult).toEqual({
      status: "WAIT",
      reason: "DUPLICATE_DEMAND",
    });

    expect(queue.published).toHaveLength(1);
  });
});
