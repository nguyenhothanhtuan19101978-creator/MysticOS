import {
  councilAutonomousActivation,
  type CouncilAutonomousActivationResult,
} from "./CouncilAutonomousActivation";

import {
  councilWorkIntentQueue,
  type CouncilWorkIntentSource,
} from "./CouncilWorkIntentSource";

import { securityContextManager } from "../../security/context/SecurityContextManager";

export interface CouncilAutonomousWorkRuntimeOptions {
  readonly intentSource?: CouncilWorkIntentSource;
  readonly activation?: typeof councilAutonomousActivation;
}

export class CouncilAutonomousWorkRuntime {
  private intentSource: CouncilWorkIntentSource;
  private readonly activation: typeof councilAutonomousActivation;

  private running = false;
  private generation = 0;
  private processingPromise: Promise<void> | undefined;
  private checkpointPreparationPromise: Promise<void> | undefined;
  private drainPromise: Promise<void> | undefined;
  private unsubscribe: (() => void) | undefined;
  private unsubscribeSecurityContext: (() => void) | undefined;
  private checkpointPreparationRequested = false;
  private processRequested = false;
  private retryTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(options: CouncilAutonomousWorkRuntimeOptions = {}) {
    this.intentSource =
      options.intentSource ??
      councilWorkIntentQueue;

    this.activation =
      options.activation ??
      councilAutonomousActivation;
  }

  setIntentSource(intentSource: CouncilWorkIntentSource): void {
    if (this.intentSource === intentSource) return;
    if (this.running || this.processingPromise || this.drainPromise) {
      throw new Error("Cannot replace Council intent source while runtime is active or draining");
    }
    this.intentSource = intentSource;
  }

  start(): void {
    if (this.running) return;

    if (this.drainPromise) {
      throw new Error(
        "CouncilAutonomousWorkRuntime cannot start before the previous lifecycle has drained.",
      );
    }

    this.generation += 1;
    const generation = this.generation;
    this.running = true;

    this.unsubscribe =
      this.intentSource.subscribe?.(() => {
        if (this.isCurrentGeneration(generation)) {
          void this.process();
        }
      });

    // Authentication can occur after GenesisActivation. Retry pending checkpoint
    // preparation when the in-memory SecurityContext changes; the activation
    // boundary validates it before reading or publishing any checkpoint intent.
    this.unsubscribeSecurityContext =
      securityContextManager.subscribe((context) => {
        if (
          context !== null &&
          this.isCurrentGeneration(generation)
        ) {
          void this.prepareCheckpointResume();
        }
      });

    void this.prepareCheckpointResume();
  }

  /**
   * Compatibility API. Call stopAndDrain() when the caller must know that all
   * work already entered by this lifecycle has settled.
   */
  stop(): void {
    void this.stopAndDrain().catch((error) => {
      console.error(
        "[CouncilAutonomousWorkRuntime] Runtime drain failed.",
        error,
      );
    });
  }

  /**
   * Stops accepting new work and waits for activation and checkpoint preparation
   * already in flight. A new lifecycle cannot start until this promise settles.
   */
  stopAndDrain(): Promise<void> {
    if (this.drainPromise) return this.drainPromise;

    if (
      !this.running &&
      !this.processingPromise &&
      !this.checkpointPreparationPromise
    ) {
      return Promise.resolve();
    }

    this.running = false;
    this.generation += 1;
    this.checkpointPreparationRequested = false;
    this.processRequested = false;
    if (this.retryTimer !== undefined) clearTimeout(this.retryTimer);
    this.retryTimer = undefined;

    this.unsubscribe?.();
    this.unsubscribe = undefined;

    this.unsubscribeSecurityContext?.();
    this.unsubscribeSecurityContext = undefined;

    const processing = this.processingPromise;
    const preparation = this.checkpointPreparationPromise;

    const drain = Promise.allSettled([
      processing ?? Promise.resolve(),
      preparation ?? Promise.resolve(),
    ]).then((results) => {
      if (this.drainPromise === drain) {
        this.drainPromise = undefined;
      }

      const failure = results.find(
        (result): result is PromiseRejectedResult =>
          result.status === "rejected",
      );

      if (failure) {
        throw failure.reason;
      }
    });

    this.drainPromise = drain;
    return drain;
  }

  isRunning(): boolean {
    return this.running;
  }

  private isCurrentGeneration(generation: number): boolean {
    return this.running && this.generation === generation;
  }

  private prepareCheckpointResume(): Promise<void> {
    if (!this.running) return Promise.resolve();

    this.checkpointPreparationRequested = true;

    if (this.checkpointPreparationPromise) {
      return this.checkpointPreparationPromise;
    }

    const generation = this.generation;
    const preparation = this.runCheckpointPreparation(generation).finally(() => {
      if (this.checkpointPreparationPromise === preparation) {
        this.checkpointPreparationPromise = undefined;
      }
    });

    this.checkpointPreparationPromise = preparation;

    // Keep the original preparation promise rejected so stopAndDrain()
    // can observe failures. This handler only logs the error.
    void preparation.then(
      () => {
        if (this.isCurrentGeneration(generation)) {
          void this.process();
        }
      },
      (error) => {
        console.error(
          "[CouncilAutonomousWorkRuntime] Checkpoint resume preparation failed.",
          error,
        );
      },
    );

    return preparation;
  }

  private async runCheckpointPreparation(
    generation: number,
  ): Promise<void> {
    const checkpointActivation = this.activation as
      typeof this.activation & {
        enqueuePendingCheckpointIntent?: () => Promise<{
          queued: boolean;
          reason: string;
        }>;
      };

    const prepareCheckpoint =
      checkpointActivation.enqueuePendingCheckpointIntent;

    if (typeof prepareCheckpoint !== "function") return;

    while (
      this.isCurrentGeneration(generation) &&
      this.checkpointPreparationRequested
    ) {
      this.checkpointPreparationRequested = false;

      try {
        const result = await prepareCheckpoint.call(this.activation);

        if (!this.isCurrentGeneration(generation)) return;

        console.log(
          "[CouncilAutonomousWorkRuntime] Checkpoint resume preparation.",
          result,
        );
      } catch (error) {
        if (!this.isCurrentGeneration(generation)) return;

        throw error;
      }
    }
  }

  private scheduleRetry(): void {
    if (!this.running || this.retryTimer !== undefined) return;
    this.retryTimer = setTimeout(() => {
      this.retryTimer = undefined;
      if (this.running) void this.process();
    }, 5_000);
  }

  private process(): Promise<void> {
    if (!this.running) return Promise.resolve();
    if (this.retryTimer !== undefined) {
      clearTimeout(this.retryTimer);
      this.retryTimer = undefined;
    }
    if (this.processingPromise) {
      this.processRequested = true;
      return this.processingPromise;
    }

    const generation = this.generation;

    const processing = this.runProcess(generation).finally(() => {
      if (this.processingPromise === processing) {
        this.processingPromise = undefined;
        const shouldRestart = this.processRequested && this.running;
        this.processRequested = false;
        if (shouldRestart) void this.process();
      }
    });

    this.processingPromise = processing;

    // Attach logging without converting the original promise into a
    // fulfilled promise. stopAndDrain() must still observe its rejection.
    void processing.catch((error) => {
      console.error(
        "[CouncilAutonomousWorkRuntime] Autonomous processing failed.",
        error,
      );
      this.scheduleRetry();
    });

    return processing;
  }

  private async runProcess(generation: number): Promise<void> {
    while (this.isCurrentGeneration(generation)) {
      const queueSize = await this.intentSource.size?.();

      if (queueSize === 0) break;

      const result = await this.activation.activateNext();

      // The activation may have crossed an await while stop() was requested.
      // Never let that old lifecycle consume another intent after it resumes.
      if (!this.isCurrentGeneration(generation)) break;

      if (!result.activated) {
        if (typeof queueSize === "number" && queueSize > 0) {
          this.scheduleRetry();
        }
        break;
      }

      this.handleResult(result);
    }
  }

  private handleResult(
    result: CouncilAutonomousActivationResult,
  ): void {
    if (!result.result) return;

    if (result.result.status === "BLOCKED") {
      console.warn(
        "[CouncilAutonomousWorkRuntime] Autonomous work blocked.",
        {
          reason: result.reason,
          workId: result.result.workId,
        },
      );
    }

    if (result.result.status === "MAX_ITERATIONS") {
      console.warn(
        "[CouncilAutonomousWorkRuntime] Autonomous work reached max iterations.",
        {
          workId: result.result.workId,
        },
      );
    }
  }
}

export const councilAutonomousWorkRuntime =
  new CouncilAutonomousWorkRuntime();
