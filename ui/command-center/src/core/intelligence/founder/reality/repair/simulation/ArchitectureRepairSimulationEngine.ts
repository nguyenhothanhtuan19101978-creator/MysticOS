import type { ArchitectureRepairRecommendation } from "../ArchitectureRepairRecommendation";


import type { ArchitectureRepairSimulation } from "./ArchitectureRepairSimulation";



export class ArchitectureRepairSimulationEngine {



    simulate(
        recommendation:
        ArchitectureRepairRecommendation
    ):
    ArchitectureRepairSimulation {



        const critical =
        recommendation.actions.some(
            action =>
            action.priority === "CRITICAL"
        );



        const riskScore =
            critical
            ? 80
            : 30;



        const status =
            riskScore > 70
            ? "REQUIRES_APPROVAL"
            : "PASSED";



        return {


            repairId:
            recommendation.issueId,


            target:
            recommendation.actions[0]?.target
            ??
            "unknown",


            status,


            riskScore,


            expectedImprovement:
            recommendation.confidence * 100,


            impact:
            "Architecture runtime stability improvement",


            createdAt:
            Date.now()

        };

    }

}