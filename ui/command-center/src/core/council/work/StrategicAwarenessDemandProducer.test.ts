import { describe, expect, it } from "vitest";

import type {
  StrategicAwarenessSurface,
  StrategicAwarenessSurfaceListener,
} from "../../world/constitution/StrategicAwarenessSurfaceContract";

import {
  ProductionDemandFormationBoundary,
} from "./ProductionDemandFormationBoundary";

import {
  StrategicAwarenessDemandProducer,
} from "./StrategicAwarenessDemandProducer";

import type {
  CouncilWorkIntent,
} from "./CouncilWorkIntentSource";

import type {
  DemandCandidate,
} from "./DemandCandidate";

class RecordingIntentQueue {
  readonly published: CouncilWorkIntent[] = [];

  publish(intent: CouncilWorkIntent): void {
    this.published.push(intent);
  }
}
class RecordingDemandBoundary
  extends ProductionDemandFormationBoundary {

  readonly candidates: DemandCandidate[] = [];

  override submitCandidate(
    candidate: DemandCandidate,
    queue: RecordingIntentQueue,
  ) {
    this.candidates.push(candidate);

    return super.submitCandidate(
      candidate,
      queue,
    );
  }

  override submit(
    _surface: StrategicAwarenessSurface,
    _queue: RecordingIntentQueue,
  ) {
    throw new Error(
      "StrategicAwarenessDemandProducer must submit DemandCandidate, not Surface",
    );
  }
}
class RecordingAwarenessSignal {
  private listener:
    StrategicAwarenessSurfaceListener | undefined;

  private readonly surface:
    StrategicAwarenessSurface;

  constructor(
    surface: StrategicAwarenessSurface,
  ) {
    this.surface = surface;
  }

  subscribe(
    listener: StrategicAwarenessSurfaceListener,
  ): () => void {
    this.listener = listener;

    listener(this.surface);

    return () => {
      this.listener = undefined;
    };
  }

  emit(
    surface: StrategicAwarenessSurface,
  ): void {
    this.listener?.(surface);
  }

  subscriptionCount(): number {
    return this.listener ? 1 : 0;
  }
}

function createDemandSurface(
  signalId: string,
): StrategicAwarenessSurface {
  return {
    surfaceId: `surface-${signalId}`,
    timestamp: 1,
    awarenessLevel: "CRITICAL",
    health: "WARNING",
    metrics: [],
    signals: [
      {
        signalId,
        source: "StrategicRuntime",
        level: "CRITICAL",
        message:
          "Strategic planning awareness projection updated.",
        demand: {
          issue: "missing-runtime-evidence",
          target: "CouncilRuntime",
          provenance: "StrategicRuntime",
          evidencePath: "runtime://council",
          objective: "verify-runtime-evidence",
          question:
            "What runtime evidence is currently available for CouncilRuntime?",
          checkpoint:
            "MCK-AWARENESS-DEMAND-001",
        },
        timestamp: 1,
      },
    ],
  };
}

describe("Strategic Awareness Demand Producer", () => {
  it("converts an awareness demand into a queued CouncilWorkIntent", () => {
    const signal =
      new RecordingAwarenessSignal(
        createDemandSurface(
          "awareness-demand-001",
        ),
      );

    const queue =
      new RecordingIntentQueue();

    const producer =
      new StrategicAwarenessDemandProducer(
        signal,
        new ProductionDemandFormationBoundary(),
        queue,
      );

    producer.start();

    expect(queue.published).toEqual([
      {
        intentId: "awareness-demand-001",
        requester: "StrategicRuntime",
        objective:
          "verify-runtime-evidence",
        question:
          "What runtime evidence is currently available for CouncilRuntime?",
        checkpoint:
          "MCK-AWARENESS-DEMAND-001",
        resource: "runtime://council",
      },
    ]);
  });
  it("forms a DemandCandidate before crossing the production demand boundary", () => {
  const signal =
    new RecordingAwarenessSignal(
      createDemandSurface(
        "awareness-demand-candidate-001",
      ),
    );

  const queue =
    new RecordingIntentQueue();

  const boundary =
    new RecordingDemandBoundary();

  const producer =
    new StrategicAwarenessDemandProducer(
      signal,
      boundary,
      queue,
    );

  producer.start();

  expect(boundary.candidates).toEqual([
    {
      candidateId:
        "awareness-demand-candidate-001",
      issue:
        "missing-runtime-evidence",
      target:
        "CouncilRuntime",
      provenance:
        "StrategicRuntime",
      evidencePath:
        "runtime://council",
      objective:
        "verify-runtime-evidence",
      question:
        "What runtime evidence is currently available for CouncilRuntime?",
      checkpoint:
        "MCK-AWARENESS-DEMAND-001",
    },
  ]);
});

  it("does not create work from generic awareness without demand semantics", () => {
    const surface:
      StrategicAwarenessSurface = {
        surfaceId: "surface-generic-001",
        timestamp: 1,
        awarenessLevel: "ACTIVE",
        health: "HEALTHY",
        metrics: [],
        signals: [
          {
            signalId: "generic-awareness-001",
            source:
              "StrategicPlanningWorldStateProjection",
            level: "ACTIVE",
            message:
              "Strategic planning awareness projection updated.",
            timestamp: 1,
          },
        ],
      };

    const signal =
      new RecordingAwarenessSignal(surface);

    const queue =
      new RecordingIntentQueue();

    const producer =
      new StrategicAwarenessDemandProducer(
        signal,
        new ProductionDemandFormationBoundary(),
        queue,
      );

    producer.start();

    expect(queue.published).toEqual([]);
  });

  it("subscribes to awareness only once", () => {
    const signal =
      new RecordingAwarenessSignal(
        createDemandSurface(
          "awareness-demand-002",
        ),
      );

    const queue =
      new RecordingIntentQueue();

    const producer =
      new StrategicAwarenessDemandProducer(
        signal,
        new ProductionDemandFormationBoundary(),
        queue,
      );

    producer.start();
    producer.start();

    expect(signal.subscriptionCount()).toBe(1);
    expect(queue.published).toHaveLength(1);
  });

  it("stops consuming awareness after stop", () => {
    const signal =
      new RecordingAwarenessSignal(
        createDemandSurface(
          "awareness-demand-003",
        ),
      );

    const queue =
      new RecordingIntentQueue();

    const producer =
      new StrategicAwarenessDemandProducer(
        signal,
        new ProductionDemandFormationBoundary(),
        queue,
      );

    producer.start();

    const initialCount =
      queue.published.length;

    producer.stop();

    signal.emit(
      createDemandSurface(
        "awareness-demand-004",
      ),
    );

    expect(queue.published.length)
      .toBe(initialCount);
  });
});
  it("forms a DemandCandidate from structured awareness demand without parsing message semantics", () => {
    const surface: StrategicAwarenessSurface = {
      surfaceId: "surface-structured-demand-001",
      timestamp: 1,
      awarenessLevel: "CRITICAL",
      health: "WARNING",
      metrics: [],
      signals: [
        {
          signalId: "structured-demand-001",
          source: "StrategicPlanningWorldStateProjection",
          level: "CRITICAL",
          message: "Strategic planning awareness projection updated.",
          timestamp: 1,
          demand: {
            issue: "missing-runtime-evidence",
            target: "CouncilRuntime",
            provenance: "StrategicPlanningWorldStateProjection",
            evidencePath: "runtime://council",
            objective: "verify-runtime-evidence",
            question:
              "What runtime evidence is currently available for CouncilRuntime?",
            checkpoint: "MCK-STRUCTURED-AWARENESS-DEMAND-001",
          },
        },
      ],
    };

    const signal =
      new RecordingAwarenessSignal(surface);

    const queue =
      new RecordingIntentQueue();

    const boundary =
      new RecordingDemandBoundary();

    const producer =
      new StrategicAwarenessDemandProducer(
        signal,
        boundary,
        queue,
      );

    producer.start();

    expect(boundary.candidates).toEqual([
      {
        candidateId: "structured-demand-001",
        issue: "missing-runtime-evidence",
        target: "CouncilRuntime",
        provenance:
          "StrategicPlanningWorldStateProjection",
        evidencePath: "runtime://council",
        objective: "verify-runtime-evidence",
        question:
          "What runtime evidence is currently available for CouncilRuntime?",
        checkpoint:
          "MCK-STRUCTURED-AWARENESS-DEMAND-001",
      },
    ]);

    expect(queue.published).toHaveLength(1);
  });
