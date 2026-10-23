/**
 * MysticOS Architecture Intelligence
 *
 * Governance Engine
 *
 * Evaluates architecture metrics
 * against governance policies.
 *
 * MCK-019.C.6.6.3
 */



import type {
    ArchitecturePolicy
} from "./ArchitecturePolicy";


import {
    DefaultArchitecturePolicy
} from "./ArchitecturePolicy";


import type {
    GovernanceDecision
} from "./GovernanceDecision";







export interface GovernanceMetrics {


    score:number;


    cycles:number;


    violations:number;



}









export class GovernanceEngine {





    private policy:
    ArchitecturePolicy;







    constructor(
        policy:
        ArchitecturePolicy =
        DefaultArchitecturePolicy
    ){

        this.policy =
            policy;

    }









    evaluate(
        metrics:GovernanceMetrics
    ):
    GovernanceDecision {



        const reasons:string[] =
            [];







        // =========================
        // Circular Dependency
        // =========================


        if(
            metrics.cycles >
            this.policy.maxCycles
        ){

            reasons.push(

                "Circular dependency threshold exceeded."

            );

        }







        // =========================
        // Layer Violation
        // =========================


        if(
            metrics.violations >
            this.policy.maxViolations
        ){

            reasons.push(

                "Architecture layer violation detected."

            );

        }








        // =========================
        // Health Score
        // =========================


        if(
            metrics.score <
            this.policy.minimumScore
        ){

            reasons.push(

                "Architecture health score below minimum."

            );

        }








        let status:
        GovernanceDecision["status"];





        if(
            reasons.length === 0
        ){

            status =
                "APPROVED";

        }

        else if(
            metrics.score < 50
        ){

            status =
                "BLOCKED";

        }

        else
        {

            status =
                "WARNING";

        }








        return {


            status,


            reasons,


            timestamp:
                new Date()
                .toISOString()


        };

    }





}