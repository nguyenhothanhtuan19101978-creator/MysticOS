import type { FounderExecutorContract } from "./FounderExecutorContract";

export class FounderExecutorRegistry {

    private static executors:
        Map<string, FounderExecutorContract> =
        new Map();


    static register(
        executor: FounderExecutorContract
    ): void {

        this.executors.set(
            executor.id,
            executor
        );

    }


    static get(
        id: string
    ): FounderExecutorContract | undefined {

        return this.executors.get(id);

    }

}
