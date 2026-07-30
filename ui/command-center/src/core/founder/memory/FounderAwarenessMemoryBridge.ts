import type { FounderInsight }
from "../awareness/FounderInsight";


export interface AwarenessMemoryRecord {

    id: string;

    insight: string;

    source: string;

    timestamp: number;
}



export class FounderAwarenessMemoryBridge {


    private records:
        AwarenessMemoryRecord[] = [];



    store(
        insight: FounderInsight
    ): AwarenessMemoryRecord {


        const record =
        {

            id:
                crypto.randomUUID(),

            insight:
                String(insight),

            source:
                "FOUNDER_AWARENESS",

            timestamp:
                Date.now()
        };


        this.records.push(
            record
        );


        return record;
    }



    list():
        AwarenessMemoryRecord[] {

        return this.records;
    }
}
