import type {
    SecurityEvidenceEventType,
    SecurityEvidenceRecord
} from "./SecurityEvidenceTypes";


export interface SecurityEvidenceInput {

    eventType: SecurityEvidenceEventType;

    contextId: string;

    identityId?: string | null;

    provider?: string | null;

    capability?: string | null;

    resource?: string | null;

    reason: string;

}


export class SecurityEvidenceService {


    private records:
        SecurityEvidenceRecord[] =
        [];


    record(
        input: SecurityEvidenceInput
    ): SecurityEvidenceRecord {


        const record:
            SecurityEvidenceRecord = {

            evidenceId:
                crypto.randomUUID(),

            eventType:
                input.eventType,

            contextId:
                input.contextId,

            identityId:
                input.identityId ??
                null,

            provider:
                input.provider ??
                null,

            capability:
                input.capability ??
                null,

            resource:
                input.resource ??
                null,

            reason:
                input.reason,

            timestamp:
                Date.now(),

        };


        this.records.push(
            record
        );


        return record;

    }


    getRecords():
        SecurityEvidenceRecord[] {

        return [
            ...this.records
        ];

    }


    getRecordsByContext(
        contextId: string
    ):
        SecurityEvidenceRecord[] {

        return this.records.filter(
            record =>
                record.contextId ===
                contextId
        );

    }


    clear(): void {

        this.records = [];

    }

}


export const securityEvidenceService =
    new SecurityEvidenceService();