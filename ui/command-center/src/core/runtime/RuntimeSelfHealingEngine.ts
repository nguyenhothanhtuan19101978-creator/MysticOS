// src/core/runtime/RuntimeSelfHealingEngine.ts


import type {
    RuntimeHealthReport
} from "./RuntimeHealthMonitor";


import {
    RuntimeFailureDetector
} from "./RuntimeFailureDetector";


import type {
    RuntimeFailureReport
} from "./RuntimeFailureDetector";


import {
    RuntimeRecoveryStrategy
} from "./RuntimeRecoveryStrategy";


import type {
    RuntimeRecoveryPlan
} from "./RuntimeRecoveryStrategy";


import {
    RuntimeRegistry
} from "./RuntimeRegistry";

import {
    securityContextManager
} from "../security/context/SecurityContextManager";

import {
    securityEnforcementChain
} from "../security/enforcement/SecurityEnforcementChain";







/**
 * Healing execution status
 */
export type HealingStatus =

    | "SUCCESS"

    | "FAILED"

    | "SKIPPED";







/**
 * Healing report
 */
export interface RuntimeHealingReport {


    runtime:string;


    action:string;


    success:boolean;


    status:HealingStatus;


    attempt:number;


    reason:string;


    governanceDecisionId?:string;


    completedAt:number;


}







/**
 * Runtime Self Healing Engine
 *
 * Detect -> Decide -> Recover -> Verify
 */
export class RuntimeSelfHealingEngine {




    private readonly detector:
        RuntimeFailureDetector;



    private readonly strategy:
        RuntimeRecoveryStrategy;



    private readonly registry:
        RuntimeRegistry;



    private history:
        RuntimeHealingReport[] =
        [];







    constructor(
        registry:RuntimeRegistry
    ){


        this.registry =
            registry;


        this.detector =
            new RuntimeFailureDetector();


        this.strategy =
            new RuntimeRecoveryStrategy();

    }







    /**
     * Execute healing from reports
     */
    async heal(
        reports:RuntimeHealthReport[],
        governanceDecisionId?:string
    ):
    Promise<RuntimeHealingReport[]> {



        const failures =
            this.detector.detectAll(
                reports
            );



        const results:
            RuntimeHealingReport[] =
            [];



        for(
            const failure
            of failures
        ){


            const result =
                await this.recover(
                    failure,
                    governanceDecisionId
                );


            results.push(
                result
            );


        }



        return results;

    }







    /**
     * Recover one runtime
     */
    private async recover(
        failure:
        RuntimeFailureReport,
        governanceDecisionId?:string
    ):
    Promise<RuntimeHealingReport> {



        const plan:
            RuntimeRecoveryPlan =
            this.strategy.createPlan(
                failure
            );

        let authorizedGovernanceDecisionId =
            governanceDecisionId;

        if (
            plan.action === "RESTART"
        ) {
            const authorization =
                securityEnforcementChain.enforce({
                    context:
                        securityContextManager.getContext(),
                    capability:
                        "MACHINE_INTERVENTION",
                    resource:
                        failure.id,
                    governanceDecisionId,
                });

            authorizedGovernanceDecisionId =
                authorization.governanceDecisionId ??
                undefined;

            if (!authorization.allowed) {
                return this.record({
                    runtime:
                        failure.name,
                    action:
                        plan.action,
                    success:
                        false,
                    status:
                        "SKIPPED",
                    attempt:
                        0,
                    reason:
                        authorization.reason,
                    governanceDecisionId:
                        authorizedGovernanceDecisionId,
                    completedAt:
                        Date.now(),
                });
            }
        }



        if(
            !this.strategy.canRecover(
                plan
            )
        ){


            return this.record({


                runtime:
                    failure.name,


                action:
                    plan.action,


                success:false,


                status:
                    "SKIPPED",


                attempt:0,


                reason:
                    plan.reason,

                governanceDecisionId:
                    authorizedGovernanceDecisionId,

                completedAt:
                    Date.now()


            });


        }






        let attempt = 0;



        try {


            while(
                attempt <
                plan.retry
            ){


                attempt++;



                if(
                    plan.action ===
                    "RESTART"
                ){


                    await this.registry
                        .restart(
                            failure.id
                        );


                    break;

                }


            }






            const runtime =
                this.registry.get(
                    failure.id
                );



            const success =
                runtime !== undefined
                &&
                runtime.descriptor.state ===
                "RUNNING";






            return this.record({


                runtime:
                    failure.name,


                action:
                    plan.action,


                success,


                status:
                    success
                    ?
                    "SUCCESS"
                    :
                    "FAILED",


                attempt,


                reason:
                    plan.reason,

                governanceDecisionId:
                    authorizedGovernanceDecisionId,

                completedAt:
                    Date.now()


            });



        }
        catch(error){


            return this.record({


                runtime:
                    failure.name,


                action:
                    plan.action,


                success:false,


                status:
                    "FAILED",


                attempt,


                reason:
                    String(error),

                governanceDecisionId:
                    authorizedGovernanceDecisionId,

                completedAt:
                    Date.now()


            });


        }


    }







    /**
     * Save history
     */
    private record(
        report:
        RuntimeHealingReport
    ):
    RuntimeHealingReport {


        this.history.push(
            report
        );


        return report;

    }







    /**
     * Healing history
     */
    getHistory():
    RuntimeHealingReport[] {


        return [
            ...this.history
        ];

    }







    /**
     * Statistics
     */
    stats(){


        return {


            total:
                this.history.length,


            success:
                this.history.filter(
                    h =>
                    h.success
                ).length,


            failed:
                this.history.filter(
                    h =>
                    !h.success
                ).length


        };


    }


}