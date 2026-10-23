/**
 * MysticOS Runtime Healing Constitution Observation Bridge v1.0
 *
 * Role:
 * - Bridge Constitution perception into Mystic Eye observation stream
 * - Preserve observation boundary
 * - No decision authority
 */



import {

    runtimeHealingConstitutionPerceptionAdapter

}
from "./RuntimeHealingConstitutionPerceptionAdapter";







export interface ConstitutionObservationEvent {


    id:string;


    source:string;


    healthScore:number;


    awareness:string;


    warningLevel:string;


    observedAt:number;


}








export class RuntimeHealingConstitutionObservationBridge {





    private events:

        ConstitutionObservationEvent[] = [];







    capture():

    ConstitutionObservationEvent {




        const signal =

            runtimeHealingConstitutionPerceptionAdapter

                .observe();






        const event:

            ConstitutionObservationEvent = {


                id:

                    crypto.randomUUID(),


                source:

                    signal.source,


                healthScore:

                    signal.healthScore,


                awareness:

                    signal.awareness,


                warningLevel:

                    signal.warningLevel,


                observedAt:

                    signal.observedAt


            };







        this.events.push(event);







        return event;

    }







    history():

    ConstitutionObservationEvent[] {


        return [

            ...this.events

        ];

    }



}







export const runtimeHealingConstitutionObservationBridge =

    new RuntimeHealingConstitutionObservationBridge();