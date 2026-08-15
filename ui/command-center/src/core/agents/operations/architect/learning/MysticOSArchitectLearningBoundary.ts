import type {
    MysticOSArchitectCollectiveKnowledge
} from "./MysticOSArchitectCollectiveKnowledge";

export class MysticOSArchitectLearningBoundary {

    selectRelevantKnowledge(
        knowledge:MysticOSArchitectCollectiveKnowledge[],
        minimumConfidence:number = 60
    ){

        return knowledge
            .filter(
                entry =>
                    entry.sealed &&
                    entry.confidence >=
                    minimumConfidence
            )
            .sort(
                (
                    a,
                    b
                ) =>
                    b.confidence -
                    a.confidence
            );

    }

    canInfluenceDecision(
        entry:MysticOSArchitectCollectiveKnowledge
    ){

        if (
            !entry.sealed
        ){

            throw new Error(
                "Unsealed knowledge cannot influence architecture decisions."
            );

        }

        return {

            allowed:
                entry.confidence >= 60 &&
                entry.occurrences >= 1,

            confidence:
                entry.confidence,

            pattern:
                entry.pattern

        };

    }

}
