import type {
    MysticOSCollectiveLesson
} from "./MysticOSCollectiveLesson";

import type {
    MysticOSCollectiveMemory
} from "./MysticOSCollectiveMemory";

export class MysticOSCollectiveMemoryEngine {

    consolidate(
        lesson:MysticOSCollectiveLesson
    ):MysticOSCollectiveMemory {

        if (
            !lesson.sealed
        ){

            throw new Error(
                "Only sealed collective lessons may become memory."
            );

        }

        const status =
            lesson.disagreement >= 60
                ? "CONTESTED"
                : "ACTIVE";

        return {

            collectiveMemoryId:
                lesson.collectiveLessonId +
                "-memory",

            pairId:
                lesson.pairId,

            architectIds:[
                ...lesson.sourceArchitectIds
            ],

            lessonIds:[
                lesson.collectiveLessonId
            ],

            principle:
                lesson.principle,

            confidence:
                lesson.confidence,

            agreement:
                lesson.agreement,

            disagreement:
                lesson.disagreement,

            reinforcementCount:
                1,

            contradictionCount:
                0,

            status,

            lastUpdatedAt:
                Date.now(),

            createdAt:
                Date.now(),

            sealed:true

        };

    }

    reinforce(
        memory:MysticOSCollectiveMemory,
        confidenceDelta:number
    ):MysticOSCollectiveMemory {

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

            lastUpdatedAt:
                Date.now(),

            status:
                "ACTIVE"

        };

    }

    registerContradiction(
        memory:MysticOSCollectiveMemory,
        severity:number
    ):MysticOSCollectiveMemory {

        const bounded =
            Math.max(
                0,
                Math.min(
                    100,
                    severity
                )
            );

        const confidence =
            Math.max(
                0,
                memory.confidence -
                Math.round(
                    bounded / 5
                )
            );

        return {

            ...memory,

            confidence,

            disagreement:
                Math.min(
                    100,
                    memory.disagreement +
                    Math.round(
                        bounded / 2
                    )
                ),

            contradictionCount:
                memory.contradictionCount +
                1,

            status:
                confidence < 30
                    ? "DECAYING"
                    : "CONTESTED",

            lastUpdatedAt:
                Date.now()

        };

    }

}
