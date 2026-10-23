import type {

    SecurityIntelligenceSnapshot

}
from "./SecurityIntelligenceSnapshot";





export class SecurityTelemetryHistory {



    private history:

        SecurityIntelligenceSnapshot[] = [];





    record(

        snapshot:SecurityIntelligenceSnapshot

    ):void {



        this.history.push(

            snapshot

        );


    }





    getAll():

        SecurityIntelligenceSnapshot[] {



        return [

            ...this.history

        ];

    }





    latest():

        SecurityIntelligenceSnapshot | null {



        if(

            this.history.length === 0

        ){

            return null;

        }



        return (

            this.history[

                this.history.length - 1

            ]

        );


    }





    clear():void {



        this.history = [];


    }



}





export const securityTelemetryHistory =

    new SecurityTelemetryHistory();
