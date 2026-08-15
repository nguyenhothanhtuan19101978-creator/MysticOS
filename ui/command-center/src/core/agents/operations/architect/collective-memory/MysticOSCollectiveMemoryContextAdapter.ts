import type {
    MysticOSCollectiveMemory
} from "./MysticOSCollectiveMemory";

export interface MysticOSCollectiveMemoryContext {

    pairId:string;

    memories:MysticOSCollectiveMemory[];

    activePrinciples:string[];

    contestedPrinciples:string[];

}

export class MysticOSCollectiveMemoryContextAdapter {

    build(
        pairId:string,
        memories:MysticOSCollectiveMemory[]
    ):MysticOSCollectiveMemoryContext {

        const pairMemories =
            memories.filter(
                memory =>
                    memory.pairId ===
                    pairId
            );

        return {

            pairId,

            memories:[
                ...pairMemories
            ],

            activePrinciples:
                pairMemories
                    .filter(
                        memory =>
                            memory.status ===
                            "ACTIVE"
                    )
                    .map(
                        memory =>
                            memory.principle
                    ),

            contestedPrinciples:
                pairMemories
                    .filter(
                        memory =>
                            memory.status ===
                            "CONTESTED"
                    )
                    .map(
                        memory =>
                            memory.principle
                    )

        };

    }

}
