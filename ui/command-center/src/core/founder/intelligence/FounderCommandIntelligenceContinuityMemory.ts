export interface FounderCommandContinuityMemory {

    commandId: string;

    memoryType:
        | "INTENT"
        | "DECISION"
        | "GOVERNANCE"
        | "LEARNING";

    content: string;

    timestamp: number;

}



export class FounderCommandIntelligenceContinuityMemory {


    static preserve(
        memory: FounderCommandContinuityMemory
    ): FounderCommandContinuityMemory {


        return {

            ...memory,

            timestamp:
                Date.now()

        };

    }

}
