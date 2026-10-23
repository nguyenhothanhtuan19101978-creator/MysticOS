// src/core/security/audit/SecurityAuditTimelineRegistry.ts


export type SecurityAuditTimelineType =

    | "SECURITY_EVENT"

    | "THREAT_SIGNAL"

    | "GOVERNANCE_REVIEW"

    | "RESPONSE_PLAN"

    | "RUNTIME_ACTION";





export interface SecurityAuditTimelineRecord {


    id:string;


    type:SecurityAuditTimelineType;


    sourceId:string;


    description:string;


    timestamp:number;


    payload?:unknown;


}





export class SecurityAuditTimelineRegistry {



    private records:

        SecurityAuditTimelineRecord[] = [];





    record(

        entry:SecurityAuditTimelineRecord

    ):void {


        this.records.push(

            entry

        );


    }





    list():

        SecurityAuditTimelineRecord[] {


        return [

            ...this.records

        ];


    }





    latest(

        count:number = 50

    ):


        SecurityAuditTimelineRecord[] {


        return this.records.slice(

            -count

        );


    }



}





export const securityAuditTimelineRegistry =

    new SecurityAuditTimelineRegistry();
