
import type {
  StrategicAwarenessSurfaceSignal,
} from "../../world/constitution/StrategicAwarenessSurfaceSignalContract";

import type {
  StrategicAwarenessSurface,
} from "../../world/constitution/StrategicAwarenessSurfaceContract";

import {
  ProductionDemandFormationBoundary,
} from "./ProductionDemandFormationBoundary";

import {
  createDemandCandidate,
  type DemandCandidate,
} from "./DemandCandidate";

import type {
  CouncilWorkIntent,
} from "./CouncilWorkIntentSource";

export interface CouncilWorkIntentPublisher {
  publish(
    intent: CouncilWorkIntent,
  ): void | boolean | Promise<void | boolean>;
}

export class StrategicAwarenessDemandProducer {
  private unsubscribe: (() => void) | undefined;

  /**
   * Prevents callbacks from accepting new demand during shutdown.
   */
  private accepting = false;

  /**
   * Tracks every demand consumption accepted by this producer.
   */
  private readonly inFlightConsumptions = new Set<Promise<void>>();

  private readonly awarenessSignal: StrategicAwarenessSurfaceSignal;

  private readonly demandBoundary: ProductionDemandFormationBoundary;

  private readonly intentQueue: CouncilWorkIntentPublisher;

  constructor(
    awarenessSignal: StrategicAwarenessSurfaceSignal,
    demandBoundary: ProductionDemandFormationBoundary,
    intentQueue: CouncilWorkIntentPublisher,
  ) {
    this.awarenessSignal = awarenessSignal;
    this.demandBoundary = demandBoundary;
    this.intentQueue = intentQueue;
  }

  start(): void {
    console.log("[TRACE DEMAND PRODUCER] START");

    // Already subscribed: do not create duplicate listeners.
    if (this.unsubscribe) {
      return;
    }

    this.accepting = true;

    try {
      const unsubscribe = this.awarenessSignal.subscribe(
        (surface: StrategicAwarenessSurface) => {
          // Ignore callbacks arriving after shutdown has started,
          // including callbacks from a signal that failed to unsubscribe.
          if (!this.accepting) {
            return;
          }

          console.log(
            "[TRACE DEMAND PRODUCER] SURFACE RECEIVED",
            {
              signals: surface.signals.length,
              hasDemand: surface.signals.some(
                (signal) => !!signal.demand,
              ),
            },
          );

          const consumption = this.consume(surface);

          this.inFlightConsumptions.add(consumption);

          void consumption
            .catch((error) => {
              console.error(
                "[StrategicAwarenessDemandProducer] Failed to persist Council demand.",
                error,
              );
            })
            .finally(() => {
              this.inFlightConsumptions.delete(consumption);
            });
        },
      );

      this.unsubscribe = unsubscribe;
    } catch (error) {
      // Subscription failed: restore the inactive state.
      this.accepting = false;
      throw error;
    }
  }

  stop(): void {
    // Block new demand before attempting to unsubscribe.
    this.accepting = false;

    const unsubscribe = this.unsubscribe;

    if (!unsubscribe) {
      return;
    }

    // IMPORTANT:
    // Keep the unsubscribe handle if unsubscribe throws.
    // This allows a later stopAndDrain() call to retry.
    unsubscribe();

    // Clear the handle only after successful unsubscription.
    this.unsubscribe = undefined;
  }

  /**
   * Stops accepting new surfaces, unsubscribes and waits for every
   * consumption operation accepted by this producer lifecycle.
   *
   * If unsubscribe fails, the failure is preserved and the handle
   * remains available for a subsequent retry.
   */
  async stopAndDrain(): Promise<void> {
    let stopFailed = false;
    let stopError: unknown;

    try {
      this.stop();
    } catch (error) {
      stopFailed = true;
      stopError = error;
    }

    const results = await Promise.allSettled([
      ...this.inFlightConsumptions,
    ]);

    const rejected = results.find(
      (result): result is PromiseRejectedResult =>
        result.status === "rejected",
    );

    // Preserve the unsubscribe error as the primary shutdown failure.
    if (stopFailed) {
      throw stopError;
    }

    if (rejected) {
      throw rejected.reason;
    }
  }

  private async consume(
    surface: StrategicAwarenessSurface,
  ): Promise<void> {
    console.log("[TRACE DEMAND PRODUCER] CONSUME");

    const candidate = this.formDemandCandidate(surface);

    if (!candidate) {
      return;
    }

    console.log(
      "[TRACE DEMAND PRODUCER] SUBMIT CANDIDATE",
      candidate,
    );

    await this.demandBoundary.submitCandidateAsync(
      candidate,
      this.intentQueue,
    );
  }

  private formDemandCandidate(
    surface: StrategicAwarenessSurface,
  ): DemandCandidate | null {
    const signal = surface.signals.find(
      (candidate) =>
        candidate.message.trim().length > 0 &&
        candidate.source.trim().length > 0 &&
        candidate.level !== "DORMANT",
    );

    if (!signal || !signal.demand) {
      return null;
    }

    return createDemandCandidate({
      candidateId: signal.signalId,
      issue: signal.demand.issue,
      target: signal.demand.target,
      provenance: signal.demand.provenance,
      evidencePath: signal.demand.evidencePath,
      objective: signal.demand.objective,
      question: signal.demand.question,
      checkpoint: signal.demand.checkpoint,
    });
  }
}
