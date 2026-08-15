import type {
    MysticOSArchitectMemoryCandidate
} from "./MysticOSArchitectMemoryCandidate";

import type {
    MysticOSArchitectLongTermMemory
} from "./MysticOSArchitectLongTermMemory";

export class MysticOSArchitectMemoryConsolidationEngine {

    classifyImportance(
        confidence:number,
        recurrence:number
    ):MysticOSArchitectMemoryCandidate["importance"] {

        const score =
            confidence +
            recurrence * 10;

        if (
            score >= 130
        ){

            return "CRITICAL";

        }

        if (
            score >= 100
        ){

            return "HIGH";

        }

        if (
            score >= 70
        ){

            return "MEDIUM";

        }

        return "LOW";

    }

    consolidate(
        candidate:MysticOSArchitectMemoryCandidate
    ):MysticOSArchitectLongTermMemory {

        if (
            !candidate.sealed
        ){

            throw new Error(
                "Unsealed memory candidate cannot be consolidated."
            );

        }

        return {

            memoryId:
                candidate.candidateId,

            pairId:
                candidate.pairId,

            capabilityId:
                candidate.capabilityId,

            pattern:
                candidate.pattern,

            lesson:
                candidate.lesson,

            evidenceIds:
                [
                    ...candidate.evidenceIds
                ],

            confidence:
                candidate.confidence,

            recurrence:
                candidate.recurrence,

            importance:
                candidate.importance,

            firstObservedAt:
                candidate.createdAt,

            lastObservedAt:
                candidate.createdAt,

            accessCount:
                0,

            sealed:true

        };

    }

}
