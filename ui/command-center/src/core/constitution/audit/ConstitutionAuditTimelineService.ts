/**
 * MysticOS Constitution Audit
 *
 * Constitution Audit Timeline Service v1.0
 *
 * Responsibility:
 * - Store Constitution audit records
 * - Provide immutable timeline access
 *
 * Boundary:
 * - Read only output
 * - No mutation of Constitution
 * - No authority
 * - No execution
 */


import type {
    ConstitutionGovernanceObservation
} from "../observation/ConstitutionGovernanceObservation";


import type {
    ConstitutionAuditRecord
} from "./ConstitutionAuditRecord";



export class ConstitutionAuditTimelineService {


    private readonly records:
        ConstitutionAuditRecord[] = [];



    public appendObservation(
        observation:
            ConstitutionGovernanceObservation
    ): ConstitutionAuditRecord {


        const record:
            ConstitutionAuditRecord = {


                auditId:
                    this.createAuditId(),


                eventType:
                    "OBSERVATION_CREATED",


                evidenceId:
                    observation.evidenceId,


                observationId:
                    observation.observationId,


                observation,


                timestamp:
                    Date.now(),


                readonly:
                    true
            };


        this.records.push(
            record
        );


        return record;
    }





    public getTimeline():
        readonly ConstitutionAuditRecord[] {


        return [
            ...this.records
        ];
    }





    public getLatest():
        ConstitutionAuditRecord | undefined {


        return this.records[
            this.records.length - 1
        ];
    }





    private createAuditId(): string {


        return (
            "constitution-audit-" +
            Date.now() +
            "-" +
            Math.random()
                .toString(36)
                .substring(2, 10)
        );
    }
}