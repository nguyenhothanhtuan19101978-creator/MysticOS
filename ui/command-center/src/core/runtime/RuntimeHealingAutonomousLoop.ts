/**
 * MysticOS Runtime Healing Autonomous Loop v1.3
 *
 * Added:
 * - Governance Boundary
 * - Healing execution approval
 * - Governance controlled autonomy
 * - Decision -> Governance Request adapter
 */


import {
    RuntimeHealingIntelligenceService
} from "./RuntimeHealingIntelligenceService";

import type {
    RuntimeHealingInsight,
    RuntimeHealingIntelligenceReport
} from "./RuntimeHealingIntelligenceService";


import {
    RuntimeHealingMemoryAdapter
} from "./RuntimeHealingMemoryAdapter";

import type {
    RuntimeHealingMemoryRecord
} from "./RuntimeHealingMemoryAdapter";


import {
    RuntimeHealingPatternAnalyzer
} from "./RuntimeHealingPatternAnalyzer";

import type {
    RuntimeHealingPattern
} from "./RuntimeHealingPatternAnalyzer";


import {
    RuntimeHealingDecisionService
} from "./RuntimeHealingDecisionService";

import type {
    RuntimeHealingDecisionResult
} from "./RuntimeHealingDecisionService";


import {
    RuntimeHealingGovernanceGate
} from "./RuntimeHealingGovernanceGate";


import type {
    RuntimeHealingGovernanceRequest
} from "./RuntimeHealingGovernanceGate";


import {
    RuntimeHealingManager
} from "./RuntimeHealingManager";


import {
    runtimeEventStore
} from "../events/RuntimeEventStore";

import type {
    GovernanceDecision
} from "../governance/GovernanceDecision";





export interface RuntimeHealingLoopResult {


    insight: RuntimeHealingInsight;


    memories: RuntimeHealingMemoryRecord[];


    patterns: RuntimeHealingPattern[];


    decisions: RuntimeHealingDecisionResult[];


    governance: GovernanceDecision[];


    healingReport?: unknown;


    executed:boolean;


}








export class RuntimeHealingAutonomousLoop {



    private readonly intelligence:
        RuntimeHealingIntelligenceService;



    private readonly memory:
        RuntimeHealingMemoryAdapter;



    private readonly patternAnalyzer:
        RuntimeHealingPatternAnalyzer;



    private readonly decisionService:
        RuntimeHealingDecisionService;



    private readonly governance:
        RuntimeHealingGovernanceGate;



    private readonly healingManager:
        RuntimeHealingManager;








    constructor(


        intelligence:
            RuntimeHealingIntelligenceService,


        memory:
            RuntimeHealingMemoryAdapter,


        patternAnalyzer:
            RuntimeHealingPatternAnalyzer,


        decisionService:
            RuntimeHealingDecisionService,


        governance:
            RuntimeHealingGovernanceGate,


        healingManager:
            RuntimeHealingManager



    ){


        this.intelligence =
            intelligence;


        this.memory =
            memory;


        this.patternAnalyzer =
            patternAnalyzer;


        this.decisionService =
            decisionService;


        this.governance =
            governance;


        this.healingManager =
            healingManager;


    }









    private createGovernanceRequest(
        decision: RuntimeHealingDecisionResult
    ): RuntimeHealingGovernanceRequest {


        const severity =
            this.normalizeSeverity(
                decision.confidence
            );


        return {


            action:

                decision.decision,


            severity,


            component:

                decision.pattern,


            recoverable:

                decision.decision === "AUTO_HEAL",


            confidence:

                severity,


            source:

                "RuntimeHealingAutonomousLoop"


        };

    }








    private normalizeSeverity(
        value: string
    ):
        "LOW" |
        "MEDIUM" |
        "HIGH" |
        "CRITICAL" {


        if(
            value === "LOW" ||
            value === "MEDIUM" ||
            value === "HIGH" ||
            value === "CRITICAL"
        ){

            return value;

        }


        return "LOW";

    }









    async run():

    Promise<RuntimeHealingLoopResult>{





        /*
         * 1. Observe + Analyze
         */


        const insight =

            this.intelligence.analyze();



        /*
         * Intelligence observes and reasons only.
         * Healing execution must remain behind the Governance boundary.
         */
        const healingReport: RuntimeHealingIntelligenceReport | null = null;








        /*
         * 2. Capture Memory
         */


        const memories =

            this.memory.capture();









        /*
         * 3. Detect Patterns
         */


        const patterns =

            this.patternAnalyzer.analyze(

                memories

            );









        /*
         * 4. Decision Intelligence
         */


        const decisions =

            patterns.map(

                pattern =>

                    this.decisionService.decide(

                        pattern

                    )

            );









        /*
         * 5. Governance Boundary
         */


        const governance =

            decisions.map(

                decision => {


                    const request =

                        this.createGovernanceRequest(

                            decision

                        );



                    return this.governance.evaluate(

                        request

                    );


                }

            );









        const approved =

            governance.some(

                result =>

                    result.decision === "ALLOW"

            );









        /*
         * Governance Audit
         */


        governance.forEach(

            result => {


                runtimeEventStore.publish({



                    id:

                        crypto.randomUUID(),



                    type:

                        result.decision === "ALLOW"

                        ?

                        "RUNTIME_HEALING_GOVERNANCE_APPROVED"

                        :

                        "RUNTIME_HEALING_GOVERNANCE_BLOCKED",



                    source:

                        "RuntimeHealingGovernanceGate",



                    message:

                        result.reason,



                    timestamp:

                        Date.now(),



                    payload:

                        result



                });


            }

        );









        /*
         * 6. Execute only after governance approval
         */


        let executed = false;



        if(
            approved
        ){


            await this.healingManager.heal();


            executed = true;


        }









        return {


            insight,


            memories,


            patterns,


            decisions,


            governance,


            healingReport,


            executed



        };


    }



}