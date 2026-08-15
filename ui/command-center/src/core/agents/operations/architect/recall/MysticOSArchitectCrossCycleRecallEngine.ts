import type {
    MysticOSArchitectRecallQuery
} from "./MysticOSArchitectRecallQuery";

import type {
    MysticOSArchitectRecallResult
} from "./MysticOSArchitectRecallResult";

import type {
    MysticOSArchitectLongTermMemory
} from "../memory/MysticOSArchitectLongTermMemory";

export class MysticOSArchitectCrossCycleRecallEngine {

    recall(
        query:MysticOSArchitectRecallQuery,
        memories:MysticOSArchitectLongTermMemory[]
    ):MysticOSArchitectRecallResult[] {

        if (
            !query.sealed
        ){

            throw new Error(
                "Unsealed recall query cannot retrieve architectural memory."
            );

        }

        return memories

            .filter(
                memory =>
                    memory.sealed &&
                    memory.pairId === query.pairId &&
                    memory.capabilityId === query.capabilityId &&
                    memory.confidence >=
                        query.requiredConfidence
            )

            .map(
                memory => {

                    const topic =
                        query.topic.toLowerCase();

                    const searchable =
                        (
                            memory.pattern +
                            " " +
                            memory.lesson
                        ).toLowerCase();

                    const relevance =
                        searchable.includes(
                            topic
                        )
                            ? 100
                            : memory.importance ===
                              "CRITICAL"
                                ? 80
                                : 50;

                    return {

                        memoryId:
                            memory.memoryId,

                        pairId:
                            memory.pairId,

                        capabilityId:
                            memory.capabilityId,

                        pattern:
                            memory.pattern,

                        lesson:
                            memory.lesson,

                        evidenceIds:
                            [
                                ...memory.evidenceIds
                            ],

                        confidence:
                            memory.confidence,

                        importance:
                            memory.importance,

                        relevance,

                        recallReason:
                            searchable.includes(
                                topic
                            )
                                ? "Topic match with prior architectural experience."
                                : "High-value pair memory retained for contextual awareness."

                    };

                }
            )

            .sort(
                (
                    a,
                    b
                ) =>
                    b.relevance -
                    a.relevance
            );

    }

}
