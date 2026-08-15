import type {
    MysticOSArchitectLearningSignal
} from "./MysticOSArchitectLearningSignal";

import type {
    MysticOSArchitectCollectiveKnowledge
} from "./MysticOSArchitectCollectiveKnowledge";

export class MysticOSArchitectCollectiveLearningEngine {

    learn(
        pairId:string,
        capabilityId:string,
        signals:MysticOSArchitectLearningSignal[]
    ):MysticOSArchitectCollectiveKnowledge[] {

        const relevant =
            signals.filter(
                signal =>
                    signal.pairId === pairId &&
                    signal.capabilityId === capabilityId &&
                    signal.sealed
            );

        const groups =
            new Map<
                string,
                MysticOSArchitectLearningSignal[]
            >();

        for (
            const signal
            of relevant
        ){

            const existing =
                groups.get(
                    signal.type
                ) ?? [];

            groups.set(
                signal.type,
                [
                    ...existing,
                    signal
                ]
            );

        }

        const knowledge:
            MysticOSArchitectCollectiveKnowledge[] = [];

        for (
            const [
                pattern,
                group
            ]
            of groups.entries()
        ){

            const confidence =
                group.reduce(
                    (
                        total,
                        signal
                    ) =>
                        total +
                        signal.confidence,
                    0
                ) /
                group.length;

            knowledge.push({

                knowledgeId:
                    pairId +
                    "-" +
                    capabilityId +
                    "-" +
                    pattern,

                pairId,

                capabilityId,

                pattern,

                lessons:
                    group.map(
                        signal =>
                            signal.lesson
                    ),

                supportingSignals:
                    group.map(
                        signal =>
                            signal.signalId
                    ),

                confidence,

                occurrences:
                    group.length,

                lastObservedAt:
                    Math.max(
                        ...group.map(
                            signal =>
                                signal.createdAt
                        )
                    ),

                sealed:true

            });

        }

        return knowledge;

    }

}
