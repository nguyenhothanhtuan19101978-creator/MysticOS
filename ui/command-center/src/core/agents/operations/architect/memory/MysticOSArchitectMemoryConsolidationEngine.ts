import type {
    MysticOSArchitectLesson
} from "./MysticOSArchitectLesson";

import type {
    MysticOSArchitectMemory
} from "./MysticOSArchitectMemory";

export class MysticOSArchitectMemoryConsolidationEngine {

    consolidate(
        lesson:MysticOSArchitectLesson
    ):MysticOSArchitectMemory {

        if (
            !lesson.sealed
        ){

            throw new Error(
                "Only sealed lessons may become memory."
            );

        }

        const relevance =
            Math.round(
                (
                    lesson.confidence +
                    lesson.applicability
                ) / 2
            );

        return {

            memoryId:
                lesson.lessonId +
                "-memory",

            architectId:
                lesson.architectId,

            pairId:
                lesson.pairId,

            lessonId:
                lesson.lessonId,

            principle:
                lesson.principle,

            confidence:
                lesson.confidence,

            relevance,

            reinforcementCount:
                1,

            contradictionCount:
                0,

            status:
                "ACTIVE",

            lastReinforcedAt:
                Date.now(),

            createdAt:
                Date.now(),

            sealed:true

        };

    }

    reinforce(
        memory:MysticOSArchitectMemory,
        confidenceDelta:number
    ):MysticOSArchitectMemory {

        return {

            ...memory,

            confidence:
                Math.max(
                    0,
                    Math.min(
                        100,
                        memory.confidence +
                        confidenceDelta
                    )
                ),

            reinforcementCount:
                memory.reinforcementCount +
                1,

            lastReinforcedAt:
                Date.now(),

            status:
                "ACTIVE"

        };

    }

    contradict(
        memory:MysticOSArchitectMemory
    ):MysticOSArchitectMemory {

        const confidence =
            Math.max(
                0,
                memory.confidence - 20
            );

        return {

            ...memory,

            confidence,

            contradictionCount:
                memory.contradictionCount +
                1,

            status:
                confidence < 30
                    ? "DECAYING"
                    : memory.status

        };

    }

}
