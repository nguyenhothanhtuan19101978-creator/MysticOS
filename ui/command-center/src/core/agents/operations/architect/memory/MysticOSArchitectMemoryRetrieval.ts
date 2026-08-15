import type {
    MysticOSArchitectMemory
} from "./MysticOSArchitectMemory";

export class MysticOSArchitectMemoryRetrieval {

    rank(
        memories:MysticOSArchitectMemory[],
        relevanceThreshold:number = 50
    ):MysticOSArchitectMemory[] {

        return [
            ...memories
        ]
        .filter(
            memory =>
                memory.sealed &&
                memory.status !==
                    "ARCHIVED" &&
                memory.relevance >=
                    relevanceThreshold
        )
        .sort(
            (
                a,
                b
            ) =>
                (
                    b.confidence +
                    b.relevance +
                    b.reinforcementCount
                ) -
                (
                    a.confidence +
                    a.relevance +
                    a.reinforcementCount
                )
        );

    }

}
