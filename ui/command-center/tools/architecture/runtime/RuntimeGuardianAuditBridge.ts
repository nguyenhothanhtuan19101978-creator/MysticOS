import {
    RuntimeGuardianDecision
} from "./RuntimeGuardianEngine";





export interface RuntimeGuardianAuditRecord {


    timestamp:string;


    action:string;


    severity:string;


    message:string;


}









export class RuntimeGuardianAuditBridge {






    private records:

    RuntimeGuardianAuditRecord[] = [];








    record(

        decision:RuntimeGuardianDecision

    ):RuntimeGuardianAuditRecord {



        const audit:

        RuntimeGuardianAuditRecord = {


            timestamp:

                new Date()
                    .toISOString(),



            action:

                decision.action,



            severity:

                decision.severity,



            message:

                decision.message


        };






        this.records.push(

            audit

        );







        return audit;



    }









    history():

    RuntimeGuardianAuditRecord[] {



        return [

            ...this.records

        ];

    }







    latest():

    RuntimeGuardianAuditRecord | undefined {



        return this.records.at(

            -1

        );

    }





}