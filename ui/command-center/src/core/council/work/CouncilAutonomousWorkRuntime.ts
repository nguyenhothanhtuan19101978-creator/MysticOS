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

    constructor(
        options: CouncilAutonomousWorkRuntimeOptions = {},
    ) {
        this.intentSource =
            options.intentSource ??
            councilWorkIntentQueue;

        this.activation =
            options.activation ??
            councilAutonomousActivation;
    }

    start(): void {

        if (this.running) {
            return;
        }

        this.running = true;

        this.unsubscribe =
            this.intentSource.subscribe?.(() => {
                void this.process();
            });

        /*
         * Consume an intent that may already have been
         * published before runtime startup.
         */
        void this.process();
    }

    stop(): void {

        if (!this.running) {
            return;
        }

        this.running = false;

        if (this.unsubscribe) {
            this.unsubscribe();
            this.unsubscribe = undefined;
        }
    }

    isRunning(): boolean {
        return this.running;
    }

    private async process(): Promise<void> {

        if (!this.running || this.processing) {
            return;
        }

        this.processing = true;

        try {

            while (this.running) {

                if (this.intentSource.size?.() === 0) {
                    break;
                }

                const result =
                    await this.activation.activateNext();

                if (!result.activated) {
                    /*
                     * Security failure or unavailable activation
                     * must NOT consume the intent.
                     *
                     * Do not retry in a tight loop.
                     */
                    break;
                }

                this.handleResult(result);
            }

        } finally {

            this.processing = false;
        }
    }

    private handleResult(
        result: CouncilAutonomousActivationResult,
    ): void {

        if (!result.result) {
            return;
        }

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