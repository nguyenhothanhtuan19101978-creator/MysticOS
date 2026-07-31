import type {

    SecurityIntelligenceSnapshot

}
from "../intelligence/SecurityIntelligenceSnapshot";


import {

    securityIntelligenceStore

}
from "../intelligence/SecurityIntelligenceStore";





export class SecurityIntelligenceRuntimeFeed {



    publish(

        data:{

            riskScore:number;

            activeThreats:number;

            threatTrend:string;

            message:string;

        }

    ):void {



        const snapshot:

            SecurityIntelligenceSnapshot = {



                status:

                    data.riskScore > 70

                        ? "WARNING"

                        : "ONLINE",



                riskScore:

                    data.riskScore,



                threatTrend:

                    data.threatTrend,



                activeThreats:

                    data.activeThreats,



                lastUpdated:

                    Date.now(),



                message:

                    data.message



            };



        securityIntelligenceStore.update(

            snapshot

        );


    }



}





export const securityIntelligenceRuntimeFeed =

    new SecurityIntelligenceRuntimeFeed();
