import type {
    MysticOSCollectiveMemory
} from "./MysticOSCollectiveMemory";

export class MysticOSCollectiveMemoryRetrieval {

    retrieve(
        memories:MysticOSCollectiveMemory[],
        minimumConfidence:number = 50
    ):MysticOSCollectiveMemory[] {

        return [
            ...memories
        ]
        .filter(
            memory =>
                memory.sealed &&
                memory.status !==
                    "ARCHIVED" &&
                memory.confidence >=
                    minimumConfidence
        )
        .sort(
            (
                a,
                b
            ) =>
                (
                    b.confidence +
                    b.agreement +
                    b.reinforcementCount
                ) -
                (
                    a.confidence +
                    a.agreement +
                    a.reinforcementCount
                )
        );

    }

}
