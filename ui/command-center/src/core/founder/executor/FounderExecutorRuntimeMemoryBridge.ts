export interface FounderExecutorMemoryRecord {

    memoryId: string;

    commandId: string;

    evidenceId: string;

    category: string;

    timestamp: number;

}



export class FounderExecutorRuntimeMemoryBridge {



    private static memory:
        FounderExecutorMemoryRecord[] = [];



    static capture(

        commandId: string,

        evidenceId: string

    ): FounderExecutorMemoryRecord {



        const record: FounderExecutorMemoryRecord = {

            memoryId:
                crypto.randomUUID(),

            commandId,

            evidenceId,

            category:
                "FOUNDER_EXECUTOR_RUNTIME",

            timestamp:
                Date.now()

        };



        this.memory.push(
            record
        );



        return record;

    }



    static query():

        FounderExecutorMemoryRecord[] {


        return [
            ...this.memory
        ];

    }

}
