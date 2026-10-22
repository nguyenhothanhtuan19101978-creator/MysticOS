import {
  councilAutonomousActivation,
  type CouncilAutonomousActivationResult,
} from "./CouncilAutonomousActivation";

import {
  councilWorkIntentQueue,
  type CouncilWorkIntentSource,
} from "./CouncilWorkIntentSource";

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

    // Restore only an eligible checkpoint, after the activation boundary
    // validates current security state. The intent is then consumed normally.
    const checkpointActivation = this.activation as typeof this.activation & {
      enqueuePendingCheckpointIntent?: () => Promise<{
        queued: boolean;
        reason: string;
      }>;
    };

    const prepareCheckpoint =
      checkpointActivation.enqueuePendingCheckpointIntent;

    void (
      typeof prepareCheckpoint === "function"
        ? prepareCheckpoint.call(this.activation)
        : Promise.resolve({ queued: false, reason: "Checkpoint resume is not configured" })
    )
      .catch((error) => {
        console.error(
          "[CouncilAutonomousWorkRuntime] Checkpoint resume preparation failed.",
          error,
        );
      })
      .finally(() => {
        void this.process();
      });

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