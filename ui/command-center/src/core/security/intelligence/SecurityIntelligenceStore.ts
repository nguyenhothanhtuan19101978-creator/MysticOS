import type {

    SecurityIntelligenceSnapshot

}
from "./SecurityIntelligenceSnapshot";


import {

    securityTelemetryHistory

}
from "./SecurityTelemetryHistory";





export class SecurityIntelligenceStore {



    private snapshot:

        SecurityIntelligenceSnapshot = {



            status:

                "ONLINE",


            riskScore:

                0,


            threatTrend:

                "STABLE",


            activeThreats:

                0,


            lastUpdated:

                Date.now(),


            message:

                "Security intelligence initialized"


        };





    update(

        snapshot:SecurityIntelligenceSnapshot

    ):void {



        this.snapshot = snapshot;



        securityTelemetryHistory.record(

            snapshot

        );


    }





    getSnapshot():

        SecurityIntelligenceSnapshot {



        return {

            ...this.snapshot

        };


    }



}





export const securityIntelligenceStore =

    new SecurityIntelligenceStore();
