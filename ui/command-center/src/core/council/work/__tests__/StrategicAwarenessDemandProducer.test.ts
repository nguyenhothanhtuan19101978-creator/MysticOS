
import { describe, expect, it, vi } from "vitest";

import type {
  StrategicAwarenessSurface,
} from "../../../world/constitution/StrategicAwarenessSurfaceContract";

import type {
  StrategicAwarenessSurfaceListener,
} from "../../../world/constitution/StrategicAwarenessSurfaceSignalContract";

import {
  ProductionDemandFormationBoundary,
} from "../ProductionDemandFormationBoundary";

import {
  StrategicAwarenessDemandProducer,
} from "../StrategicAwarenessDemandProducer";

describe("StrategicAwarenessDemandProducer lifecycle", () => {
  it("unsubscribes and drains in-flight demand persistence", async () => {
    let listener: StrategicAwarenessSurfaceListener | undefined;
    let unsubscribeCount = 0;
    let releaseSubmission!: () => void;

    const publish = vi.fn().mockResolvedValue(true);

    const surfaceSignal = {
      subscribe: vi.fn((next: StrategicAwarenessSurfaceListener) => {
        listener = next;

        return () => {
          unsubscribeCount += 1;
          listener = undefined;
        };
      }),
      getSnapshot: vi.fn(),
    };

    const surface: StrategicAwarenessSurface = {
      surfaceId: "producer-drain-surface",
      timestamp: Date.now(),
      awarenessLevel: "ACTIVE",
      health: "HEALTHY",
      metrics: [],
      signals: [
        {
          signalId: "producer-drain-signal",
          source: "producer-drain-test",
          level: "ACTIVE",
          message: "demand",
          timestamp: Date.now(),
          demand: {
            issue: "runtime inspection",
            target: "Council runtime",
            provenance: "test",
            evidencePath: "test/evidence",
            objective: "inspect runtime",
            question: "What is the current runtime state?",
            checkpoint: "runtime-inspection",
          },
        },
      ],
    };

    const boundary = {
      submitCandidateAsync: vi.fn(
        () =>
          new Promise<void>((resolve) => {
            releaseSubmission = resolve;
          }),
      ),
    } as unknown as ProductionDemandFormationBoundary;

    const producer = new StrategicAwarenessDemandProducer(
      surfaceSignal,
      boundary,
      { publish },
    );

    producer.start();

    expect(listener).toBeTypeOf("function");

    listener?.(surface);

    const drain = producer.stopAndDrain();

    let drained = false;

    void drain.then(() => {
      drained = true;
    });

    await Promise.resolve();

    expect(drained).toBe(false);
    expect(unsubscribeCount).toBe(1);

    releaseSubmission();

    await drain;

    expect(drained).toBe(true);

    expect(
      boundary.submitCandidateAsync,
    ).toHaveBeenCalledTimes(1);
  });

  it("can stop when no demand consumption is in flight", async () => {
    const unsubscribe = vi.fn();

    const producer = new StrategicAwarenessDemandProducer(
      {
        subscribe: vi.fn(() => unsubscribe),
        getSnapshot: vi.fn(),
      },
      new ProductionDemandFormationBoundary(),
      { publish: vi.fn() },
    );

    producer.start();

    await producer.stopAndDrain();

    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it("blocks new demand and retries unsubscribe after unsubscribe fails", async () => {
    let listener: StrategicAwarenessSurfaceListener | undefined;
    let retainedListener: StrategicAwarenessSurfaceListener | undefined;

    let unsubscribeAttempts = 0;

    const unsubscribeError = new Error(
      "unsubscribe failed",
    );

    const publish = vi.fn().mockResolvedValue(true);

    const surfaceSignal = {
      subscribe: vi.fn((next: StrategicAwarenessSurfaceListener) => {
        listener = next;
        retainedListener = next;

        return () => {
          unsubscribeAttempts += 1;

          if (unsubscribeAttempts === 1) {
            throw unsubscribeError;
          }

          listener = undefined;
        };
      }),
      getSnapshot: vi.fn(),
    };

    const surface: StrategicAwarenessSurface = {
      surfaceId: "producer-unsubscribe-retry-surface",
      timestamp: Date.now(),
      awarenessLevel: "ACTIVE",
      health: "HEALTHY",
      metrics: [],
      signals: [
        {
          signalId: "producer-unsubscribe-retry-signal",
          source: "producer-unsubscribe-retry-test",
          level: "ACTIVE",
          message: "demand",
          timestamp: Date.now(),
          demand: {
            issue: "runtime inspection",
            target: "Council runtime",
            provenance: "test",
            evidencePath: "test/evidence",
            objective: "inspect runtime",
            question: "What is the current runtime state?",
            checkpoint: "runtime-inspection",
          },
        },
      ],
    };

    const boundary = {
      submitCandidateAsync: vi.fn().mockResolvedValue(undefined),
    } as unknown as ProductionDemandFormationBoundary;

    const producer = new StrategicAwarenessDemandProducer(
      surfaceSignal,
      boundary,
      { publish },
    );

    producer.start();

    expect(listener).toBeTypeOf("function");

    // First shutdown attempt: unsubscribe throws.
    await expect(
      producer.stopAndDrain(),
    ).rejects.toBe(unsubscribeError);

    expect(unsubscribeAttempts).toBe(1);

    // The original callback may still be invoked by the signal,
    // but it must not accept new demand after shutdown has started.
    retainedListener?.(surface);

    expect(
      boundary.submitCandidateAsync,
    ).not.toHaveBeenCalled();

    // Second shutdown attempt must retry the retained unsubscribe handle.
    await expect(
      producer.stopAndDrain(),
    ).resolves.toBeUndefined();

    expect(unsubscribeAttempts).toBe(2);

    expect(listener).toBeUndefined();

    expect(
      boundary.submitCandidateAsync,
    ).not.toHaveBeenCalled();
  });
});
