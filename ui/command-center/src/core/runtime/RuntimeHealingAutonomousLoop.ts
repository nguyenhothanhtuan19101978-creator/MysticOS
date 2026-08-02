
/**
 * MysticOS Runtime Healing Autonomous Loop v1.1
 *
 * Added:
 * - Governance Boundary
 * - Healing execution approval
 * - Governance controlled autonomy
 */


import {
    RuntimeHealingIntelligenceService
} from "./RuntimeHealingIntelligenceService";


import {
    RuntimeHealingMemoryAdapter
} from "./RuntimeHealingMemoryAdapter";


import {
    RuntimeHealingPatternAnalyzer
} from "./RuntimeHealingPatternAnalyzer";


import {
    RuntimeHealingDecisionService
} from "./RuntimeHealingDecisionService";


import {
    RuntimeHealingGovernanceGate
} from "./RuntimeHealingGovernanceGate";


import {
    RuntimeHealingManager
} from "./RuntimeHealingManager";


import {
    runtimeEventStore
} from "../events/RuntimeEventStore";






export interface RuntimeHealingLoopResult {


    insight:any;


    memories:any[];


    patterns:any[];


    decisions:any[];


    governance:any[];


    healingReport?:any;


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










    async run():

    Promise<RuntimeHealingLoopResult>{





        /*
         * 1. Observe + Analyze
         */


        const insight =

            this.intelligence.analyze();



        let healingReport:any = null;



        if(
            insight.healingRequired
        ){

            healingReport =
                this.intelligence.heal();

        }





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

                    this.decisionService
                        .decide(pattern)

            );










        /*
         * 5. Constitution Governance Gate
         */


        const governance =

            decisions.map(

                decision =>

                    this.governance
                        .evaluate(

                            decision

                        )

            );







        const approved =

            governance.some(

                result =>

                    result.allowed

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

                        result.allowed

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


            await this.healingManager
                .heal();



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

