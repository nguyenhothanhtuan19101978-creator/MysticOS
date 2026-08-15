import type {
    MysticOSArchitectMemory
} from "../memory/MysticOSArchitectMemory";

import type {
    MysticOSCollectiveLesson
} from "./MysticOSCollectiveLesson";

export class MysticOSCollectiveMemoryAggregator {

    aggregate(
        pairId:string,
        memories:MysticOSArchitectMemory[],
        principle:string,
        applicableContexts:string[]
    ):MysticOSCollectiveLesson {

        const pairMemories =
            memories.filter(
                memory =>
                    memory.pairId ===
                    pairId &&
                    memory.sealed
            );

        if (
            pairMemories.length === 0
        ){

            throw new Error(
                "Collective aggregation requires architect memories."
            );

        }

        const architectIds = [
            ...new Set(
                pairMemories.map(
                    memory =>
                        memory.architectId
                )
            )
        ];

        const confidence =
            Math.round(
                pairMemories.reduce(
                    (
                        total,
                        memory
                    ) =>
                        total +
                        memory.confidence,
                    0
                ) /
                pairMemories.length
            );

        const averageRelevance =
            pairMemories.reduce(
                (
                    total,
                    memory
                ) =>
                    total +
                    memory.relevance,
                0
            ) /
            pairMemories.length;

        const agreement =
            Math.min(
                100,
                Math.round(
                    averageRelevance
                )
            );

        const disagreement =
            Math.max(
                0,
                100 -
                agreement
            );

        return {

            collectiveLessonId:
                pairId +
                "-collective-lesson-" +
                Date.now(),

            pairId,

            sourceArchitectIds:
                architectIds,

            sourceMemoryIds:
                pairMemories.map(
                    memory =>
                        memory.memoryId
                ),

            principle,

            confidence,

            agreement,

            disagreement,

            applicableContexts:[
                ...applicableContexts
            ],

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
