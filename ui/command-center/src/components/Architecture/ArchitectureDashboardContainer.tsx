/**
 * MysticOS Architecture Intelligence
 *
 * Architecture Dashboard Container
 *
 * Connects runtime intelligence
 * to presentation dashboard.
 *
 * MCK-019.C.6.6.2.2
 */


import {
    ArchitectureDashboard
} from "./";



import {
    useArchitectureIntelligence
} from "./useArchitectureIntelligence";







export default function ArchitectureDashboardContainer(){



    const {
        state
    } =
    useArchitectureIntelligence();







    if(
        !state
    ){

        return (

            <div>

                Architecture Intelligence
                initializing...

            </div>

        );

    }







    return (

        <ArchitectureDashboard

            intelligence={

                {

                    score:
                        state.healthScore,


                    health:
                        state.healthStatus,


                    riskLevel:
                        state.riskLevel,


                    trend:
                        state.trend,


                    evolution:
                        state.evolution,


                    recommendations:
                        state.recommendations


                }

            }

        />

    );



}