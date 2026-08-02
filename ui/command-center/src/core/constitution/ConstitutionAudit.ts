/**
 * MysticOS Constitution Audit
 *
 * Records constitutional decisions.
 */


import type {

    ConstitutionDecision,

    ConstitutionRequest

} from "./ConstitutionTypes";



export interface ConstitutionAuditRecord {


    timestamp:number;


    request:
        ConstitutionRequest;


    decision:
        ConstitutionDecision;


}



export class ConstitutionAudit {


    private records:
        ConstitutionAuditRecord[];



    constructor(){

        this.records = [];

    }



    record(

        request:ConstitutionRequest,

        decision:ConstitutionDecision

    ){


        this.records.push({

            timestamp:
                Date.now(),

            request,

            decision

        });


    }



    history(){

        return [
            ...this.records
        ];

    }


}
