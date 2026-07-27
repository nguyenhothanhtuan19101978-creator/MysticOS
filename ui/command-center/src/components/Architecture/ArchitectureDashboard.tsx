/**
 * MysticOS Architecture Dashboard
 *
 * Main Dashboard
 *
 * MCK-019.C.6.6.2.1
 */


import HealthCard
from "./HealthCard";


import RiskCard
from "./RiskCard";


import EvolutionCard
from "./EvolutionCard";


import RecommendationList
from "./RecommendationList";





interface Props {


    intelligence:{

        score:number;

        health:string;

        riskLevel:string;

        trend:string;

        evolution:string;

        recommendations:string[];

    };

}





export default function ArchitectureDashboard(
    {
        intelligence
    }:Props
){

    return (

        <div
            style={{
                display:"grid",
                gap:"16px",
                padding:"20px"
            }}
        >

            <HealthCard

                score={
                    intelligence.score
                }

                status={
                    intelligence.health
                }

            />


            <RiskCard

                level={
                    intelligence.riskLevel
                }

            />


            <EvolutionCard

                trend={
                    intelligence.trend
                }

                evolution={
                    intelligence.evolution
                }

            />


            <RecommendationList

                items={
                    intelligence.recommendations
                }

            />

        </div>

    );

}