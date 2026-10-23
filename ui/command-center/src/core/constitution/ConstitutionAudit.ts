/**
 * MysticOS Constitution Audit
 *
 * Records constitutional decisions.
 *
 * MCK-028.1-A
 *
 * Added observer hook
 * for Constitution Event Bridge.
 */


import type {

    ConstitutionDecision,

    ConstitutionRequest

} from "./ConstitutionTypes";





export interface ConstitutionAuditRecord {


    id:string;


    timestamp:number;


    request:
        ConstitutionRequest;


    decision:
        ConstitutionDecision;


}





export type ConstitutionAuditListener =

(
    record:ConstitutionAuditRecord
)

=> void;







export class ConstitutionAudit {



    private records:
        ConstitutionAuditRecord[];



    private listeners:
        ConstitutionAuditListener[];





    private sequence =
        0;







    constructor(){


        this.records = [];


        this.listeners = [];


    }







    record(

        request:ConstitutionRequest,

        decision:ConstitutionDecision

    ):


    ConstitutionAuditRecord {



        const record:ConstitutionAuditRecord = {


            id:

                `constitution-audit-${

                    ++this.sequence

                }`,



            timestamp:

                Date.now(),



            request,



            decision


        };





        this.records.push(

            record

        );





        this.listeners

            .forEach(

                listener =>

                    listener(record)

            );





        return record;


    }








    subscribe(

        listener:ConstitutionAuditListener

    ):

    () => void {



        this.listeners.push(

            listener

        );





        return () => {


            this.listeners =

                this.listeners.filter(

                    item =>

                    item !== listener

                );


        };


    }







    history():

    ConstitutionAuditRecord[]{


        return [

            ...this.records

        ];

    }



}