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
  private readonly intentSource: CouncilWorkIntentSource;
  private readonly activation: typeof councilAutonomousActivation;

  private running = false;
  private processing = false;
  private unsubscribe: (() => void) | undefined;
  private unsubscribeSecurityContext: (() => void) | undefined;
  private checkpointPreparationInProgress = false;
  private checkpointPreparationRequested = false;

  constructor(options: CouncilAutonomousWorkRuntimeOptions = {}) {
    this.intentSource =
      options.intentSource ??
      councilWorkIntentQueue;

    this.activation =
      options.activation ??
      councilAutonomousActivation;
  }

  start(): void {
    console.log(
      "[TRACE COUNCIL RUNTIME] START ENTER",
      {
        running: this.running,
        processing: this.processing,
        queueSize: this.intentSource.size?.(),
      },
    );

    if (this.running) {
      console.log(
        "[TRACE COUNCIL RUNTIME] START SKIPPED ALREADY RUNNING",
      );
      return;
    }

    this.running = true;

    console.log(
      "[TRACE COUNCIL RUNTIME] RUNNING TRUE",
    );

    this.unsubscribe =
      this.intentSource.subscribe?.(() => {
        console.log(
          "[TRACE COUNCIL RUNTIME] QUEUE NOTIFIED",
          {
            running: this.running,
            processing: this.processing,
            queueSize: this.intentSource.size?.(),
          },
        );

        void this.process();
      });

    console.log(
      "[TRACE COUNCIL RUNTIME] SUBSCRIBED",
      {
        queueSize: this.intentSource.size?.(),
      },
    );

    // Authentication can occur after GenesisActivation. Retry pending checkpoint
    // preparation when the in-memory SecurityContext changes; the activation
    // boundary validates it before reading or publishing any checkpoint intent.
    this.unsubscribeSecurityContext = securityContextManager.subscribe((context) => {
      if (context !== null) {
        void this.prepareCheckpointResume();
      }
    });

    void this.prepareCheckpointResume();

    console.log(
      "[TRACE COUNCIL RUNTIME] START EXIT",
    );
  }

  stop(): void {
    console.log(
      "[TRACE COUNCIL RUNTIME] STOP ENTER",
      {
        running: this.running,
        processing: this.processing,
        queueSize: this.intentSource.size?.(),
      },
    );

    if (!this.running) {
      console.log(
        "[TRACE COUNCIL RUNTIME] STOP SKIPPED NOT RUNNING",
      );
      return;
    }

    this.running = false;

    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = undefined;
    }

    if (this.unsubscribeSecurityContext) {
      this.unsubscribeSecurityContext();
      this.unsubscribeSecurityContext = undefined;
    }

    console.log(
      "[TRACE COUNCIL RUNTIME] STOP EXIT",
      {
        running: this.running,
        processing: this.processing,
        queueSize: this.intentSource.size?.(),
      },
    );
  }

  isRunning(): boolean {
    return this.running;
  }

  private async prepareCheckpointResume(): Promise<void> {
    this.checkpointPreparationRequested = true;

    if (this.checkpointPreparationInProgress) {
      return;
    }

    this.checkpointPreparationInProgress = true;

    try {
      while (this.running && this.checkpointPreparationRequested) {
        this.checkpointPreparationRequested = false;

        const checkpointActivation = this.activation as typeof this.activation & {
          enqueuePendingCheckpointIntent?: () => Promise<{
            queued: boolean;
            reason: string;
          }>;
        };

        const prepareCheckpoint =
          checkpointActivation.enqueuePendingCheckpointIntent;

        if (typeof prepareCheckpoint !== "function") {
          break;
        }

        try {
          const result = await prepareCheckpoint.call(this.activation);
          console.log(
            "[CouncilAutonomousWorkRuntime] Checkpoint resume preparation.",
            result,
          );
        } catch (error) {
          console.error(
            "[CouncilAutonomousWorkRuntime] Checkpoint resume preparation failed.",
            error,
          );
        }
      }
    } finally {
      this.checkpointPreparationInProgress = false;
      void this.process();
    }
  }

  private async process(): Promise<void> {
    console.log(
      "[TRACE COUNCIL RUNTIME] PROCESS ENTER",
      {
        running: this.running,
        processing: this.processing,
        queueSize: this.intentSource.size?.(),
      },
    );

    if (!this.running) {
      console.log(
        "[TRACE COUNCIL RUNTIME] PROCESS SKIPPED NOT RUNNING",
      );
      return;
    }

    if (this.processing) {
      console.log(
        "[TRACE COUNCIL RUNTIME] PROCESS SKIPPED ALREADY PROCESSING",
      );
      return;
    }

    this.processing = true;

    console.log(
      "[TRACE COUNCIL RUNTIME] PROCESSING TRUE",
    );

    try {
      while (this.running) {
        const queueSize =
          this.intentSource.size?.();

        console.log(
          "[TRACE COUNCIL RUNTIME] LOOP",
          {
            running: this.running,
            queueSize,
          },
        );

        if (queueSize === 0) {
          console.log(
            "[TRACE COUNCIL RUNTIME] LOOP BREAK QUEUE EMPTY",
          );
          break;
        }

        console.log(
          "[TRACE COUNCIL RUNTIME] ACTIVATE NEXT",
          {
            queueSize,
          },
        );

        const result =
          await this.activation.activateNext();

        console.log(
          "[TRACE COUNCIL RUNTIME] ACTIVATE NEXT RESULT",
          {
            activated: result.activated,
            reason: result.reason,
            status: result.result?.status,
            workId: result.result?.workId,
          },
        );

        if (!result.activated) {
          console.log(
            "[TRACE COUNCIL RUNTIME] LOOP BREAK ACTIVATION FAILED",
          );
          break;
        }

        this.handleResult(result);
      }
    } finally {
      this.processing = false;

      console.log(
        "[TRACE COUNCIL RUNTIME] PROCESS FINALLY",
        {
          running: this.running,
          processing: this.processing,
          queueSize: this.intentSource.size?.(),
        },
      );
    }

    console.log(
      "[TRACE COUNCIL RUNTIME] PROCESS EXIT",
    );
  }

  private handleResult(
    result: CouncilAutonomousActivationResult,
  ): void {
    console.log(
      "[TRACE COUNCIL RUNTIME] HANDLE RESULT",
      {
        activated: result.activated,
        status: result.result?.status,
        workId: result.result?.workId,
      },
    );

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