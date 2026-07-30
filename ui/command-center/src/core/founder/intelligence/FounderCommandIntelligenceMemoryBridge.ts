export interface IntelligenceMemoryRecord {

    id: string;

    category:
        | "COMMAND"

        | "EXECUTION"

        | "FEEDBACK";

    data:
        unknown;

    timestamp:
        number;
}



export class FounderCommandIntelligenceMemoryBridge {



    private records:
        IntelligenceMemoryRecord[] = [];



    store(
        record: IntelligenceMemoryRecord
    ): void {


        this.records.push(
            record
        );
    }



    query(
        category:
            IntelligenceMemoryRecord["category"]
    ):
        IntelligenceMemoryRecord[] {


        return this.records.filter(

            record =>
                record.category === category
        );
    }



    all():
        IntelligenceMemoryRecord[] {


        return this.records;
    }
}
