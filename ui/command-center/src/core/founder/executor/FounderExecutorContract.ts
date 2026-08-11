import type { FounderExecutorRequest } from "./FounderExecutorRequest";
import type { FounderExecutorResult } from "./FounderExecutorResult";

export interface FounderExecutorContract {

    id: string;

    execute(
        request: FounderExecutorRequest
    ): FounderExecutorResult;

}
