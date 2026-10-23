/**
 * MysticOS Runtime Healing Governance Gate v2.0
 *
 * Role:
 * - Protect runtime healing execution boundary
 * - Delegate authority decisions to Governance Rule Engine
 *
 * Principle:
 * Intelligence proposes.
 * Governance decides.
 */



import {
    GovernanceRuleEngine
} from "../governance/GovernanceRuleEngine";


import type {
    GovernanceContext
} from "../governance/GovernanceContext";







export interface RuntimeHealingGovernanceRequest {


    action:string;


    severity:
        | "LOW"
        | "MEDIUM"
        | "HIGH"
        | "CRITICAL";


    confidence:string;


    component:string;


    recoverable:boolean;


    source:string;


}







export class RuntimeHealingGovernanceGate {





    private readonly engine:
        GovernanceRuleEngine;





    constructor(

        engine:
            GovernanceRuleEngine

    ){

        this.engine =
            engine;

    }









    /**
     * Evaluate healing permission
     */
    evaluate(

        request:
            RuntimeHealingGovernanceRequest

    ){




        const context:
            GovernanceContext = {


            action:
                request.action,


            severity:
                request.severity,


            confidence:
                request.confidence,


            component:
                request.component,


            recoverable:
                request.recoverable,


            source:
                request.source


        };







        return this.engine.evaluate(

            context

        );



    }



}