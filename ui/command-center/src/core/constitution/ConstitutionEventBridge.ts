/**
 * MysticOS Constitution Event Bridge
 *
 * MCK-028.1-B
 *
 * Bridges constitutional decisions
 * into MysticOS Runtime Event System.
 */


import {

    runtimeEventBus

} from "../events/RuntimeEventBus";



import type {

    ConstitutionAudit

} from "./ConstitutionAudit";



import type {

    ConstitutionAuditRecord

} from "./ConstitutionAudit";







export class ConstitutionEventBridge {



    private unsubscribe:
        (() => void) | null =
        null;







    start(

        audit:ConstitutionAudit

    ):void {



        if(this.unsubscribe){

            return;

        }






        this.unsubscribe =

            audit.subscribe(

                (

                    record:ConstitutionAuditRecord

                ) => {



                    runtimeEventBus.publish({



                        id:

                            crypto.randomUUID(),



                        type:

                            "constitution.decision",



                        source:

                            "constitution",



                        message:

                            "Constitution decision recorded",



                        timestamp:

                            record.timestamp,



                        payload:

                            record


                    });


                }

            );






        console.log(

            "🏛 Constitution Event Bridge ONLINE"

        );


    }








    stop():void {



        if(this.unsubscribe){


            this.unsubscribe();


            this.unsubscribe = null;


        }





        console.log(

            "🏛 Constitution Event Bridge STOPPED"

        );


    }



}