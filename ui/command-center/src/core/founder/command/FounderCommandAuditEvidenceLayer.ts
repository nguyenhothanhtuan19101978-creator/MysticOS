export type FounderCommandAuditEvent =
    | "CREATED"
    | "AUTHORIZED"
    | "EXECUTED"
    | "REJECTED";


export interface FounderCommandAuditRecord {

    id: string;

    commandId: string;

    event: FounderCommandAuditEvent;

    authority: "FOUNDER";

    message: string;

    timestamp: number;
}


export class FounderCommandAuditEvidenceLayer {


    private readonly records:
        FounderCommandAuditRecord[] = [];


    record(
        record: FounderCommandAuditRecord
    ): FounderCommandAuditRecord {

        this.records.push(record);

        return record;
    }


    getHistory():
        FounderCommandAuditRecord[] {

        return [
            ...this.records
        ];
    }


    getCommandHistory(
        commandId: string
    ):
        FounderCommandAuditRecord[] {

        return this.records.filter(
            record =>
                record.commandId === commandId
        );
    }
}