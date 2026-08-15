import type {
    MysticOSArchitectLongTermMemory
} from "../memory/MysticOSArchitectLongTermMemory";

import type {
    MysticOSArchitectRiskSignal
} from "./MysticOSArchitectRiskSignal";

export class MysticOSArchitectPredictiveRiskEngine {

    predict(
        pairId:string,
        capabilityId:string,
        proposalId:string,
        memories:MysticOSArchitectLongTermMemory[]
    ):MysticOSArchitectRiskSignal[] {

        const relevant =
            memories.filter(
                memory =>
                    memory.sealed &&
                    memory.pairId === pairId &&
                    memory.capabilityId === capabilityId
            );

        return relevant.map(
            memory => {

                const probability =
                    Math.min(
                        100,
                        memory.confidence +
                        memory.recurrence * 5
                    );

                const impact =
                    memory.importance ===
                    "CRITICAL"
                        ? 100
                        : memory.importance ===
                          "HIGH"
                            ? 80
                            : memory.importance ===
                              "MEDIUM"
                                ? 60
                                : 30;

                const score =
                    probability *
                    impact /
                    100;

                const level =
                    score >= 85
                        ? "CRITICAL"
                        : score >= 65
                            ? "HIGH"
                            : score >= 40
                                ? "MEDIUM"
                                : "LOW";

                return {

                    riskId:
                        proposalId +
                        "-" +
                        memory.memoryId,

                    pairId,

                    capabilityId,

                    sourceMemoryIds:
                        [
                            memory.memoryId
                        ],

                    riskPattern:
                        memory.pattern,

                    probability,

                    impact,

                    level,

                    explanation:
                        "Historical pair memory indicates a recurring architectural risk pattern.",

                    createdAt:
                        Date.now(),

                    sealed:true

                };

            }
        ).sort(
            (
                a,
                b
            ) =>
                b.impact *
                b.probability -
                a.impact *
                a.probability
        );

    }

}
