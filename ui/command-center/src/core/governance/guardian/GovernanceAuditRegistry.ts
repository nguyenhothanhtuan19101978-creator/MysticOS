import type {

    GovernanceAuditRecord

}
from "./GovernanceAuditTypes";




class GovernanceAuditRegistry {



    private records:

    GovernanceAuditRecord[] = [];





    record(

        audit:GovernanceAuditRecord

    ){


        this.records.push(

            audit

        );


        return audit;


    }





    list(){

        return [

            ...this.records

        ];

    }



}





export const governanceAuditRegistry =

    new GovernanceAuditRegistry();
