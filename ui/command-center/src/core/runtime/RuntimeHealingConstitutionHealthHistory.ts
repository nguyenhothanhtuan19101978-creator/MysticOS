/**
 * MysticOS Runtime Healing Constitution Health History v1.0
 *
 * Role:
 * - Store constitution health snapshots
 * - Provide trend observation
 * - No execution authority
 */



import type {

    RuntimeHealingConstitutionHealth

}
from "./RuntimeHealingConstitutionHealthMonitor";







export interface RuntimeHealingHealthSnapshot {


    score:number;


    status:string;


    riskLevel:string;


    trend:string;


    timestamp:number;


}







export class RuntimeHealingConstitutionHealthHistory {




    private history:

        RuntimeHealingHealthSnapshot[] = [];







    record(

        health:RuntimeHealingConstitutionHealth

    ):

    RuntimeHealingHealthSnapshot {



        const snapshot = {


            score:

                health.score,


            status:

                health.status,


            riskLevel:

                health.riskLevel,


            trend:

                health.trend,


            timestamp:

                Date.now()


        };





        this.history.push(

            snapshot

        );





        return snapshot;

    }








    getAll():

    RuntimeHealingHealthSnapshot[] {


        return [

            ...this.history

        ];

    }








    latest():

    RuntimeHealingHealthSnapshot | undefined {


        return this.history[

            this.history.length - 1

        ];

    }





}







export const runtimeHealingConstitutionHealthHistory =

    new RuntimeHealingConstitutionHealthHistory();