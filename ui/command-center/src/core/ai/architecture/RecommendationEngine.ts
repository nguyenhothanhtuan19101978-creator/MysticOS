/**
 * MysticOS Architecture Intelligence
 *
 * Recommendation Engine
 *
 * Converts governance signals
 * into architecture repair plans.
 *
 * MCK-019.C.6.6.4
 */



import type {
    GovernanceDecision
} from "./GovernanceDecision";


import type {
    ArchitectureRepairPlan
} from "./ArchitectureRepairPlan";







export class RecommendationEngine {







    static generate(
        decision:GovernanceDecision
    ):
    ArchitectureRepairPlan[] {




        const plans:
        ArchitectureRepairPlan[] =
        [];







        if(
            decision.status === "APPROVED"
        ){

            plans.push({

                strategy:
                    "NO_ACTION",


                priority:
                    "LOW",


                description:
                    "Architecture is healthy. No repair required.",


                actions:
                [
                    "Continue architecture monitoring."
                ]

            });


            return plans;

        }








        for(
            const reason of decision.reasons
        ){



            if(
                reason.includes(
                    "Circular"
                )
            ){

                plans.push({

                    strategy:
                        "REMOVE_CYCLE",


                    priority:
                        "CRITICAL",


                    description:
                        reason,


                    actions:
                    [
                        "Locate circular dependency.",
                        "Introduce abstraction boundary.",
                        "Rebuild dependency direction."
                    ]

                });


            }







            else if(
                reason.includes(
                    "layer"
                )
            ){

                plans.push({

                    strategy:
                        "RESTORE_LAYER_BOUNDARY",


                    priority:
                        "HIGH",


                    description:
                        reason,


                    actions:
                    [
                        "Review module ownership.",
                        "Move dependency to correct layer."
                    ]

                });


            }







            else if(
                reason.includes(
                    "score"
                )
            ){

                plans.push({

                    strategy:
                        "OPTIMIZE_MODULE_STRUCTURE",


                    priority:
                        "MEDIUM",


                    description:
                        reason,


                    actions:
                    [
                        "Review complexity hotspots.",
                        "Split oversized modules."
                    ]

                });

            }


        }








        return plans;


    }





}