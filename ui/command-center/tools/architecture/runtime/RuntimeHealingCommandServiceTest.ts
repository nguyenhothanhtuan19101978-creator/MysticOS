/**
 * Runtime Healing Command Surface Test
 */


import {
    RuntimeRegistry
} from "../../../src/core/runtime/RuntimeRegistry";


import {
    RuntimeHealingIntelligenceService
} from "../../../src/core/runtime/RuntimeHealingIntelligenceService";


import {
    RuntimeHealingMemoryAdapter
} from "../../../src/core/runtime/RuntimeHealingMemoryAdapter";


import {
    RuntimeHealingPatternAnalyzer
} from "../../../src/core/runtime/RuntimeHealingPatternAnalyzer";


import {
    RuntimeHealingDecisionService
} from "../../../src/core/runtime/RuntimeHealingDecisionService";


import {
    RuntimeHealingManager
} from "../../../src/core/runtime/RuntimeHealingManager";


import {
    RuntimeSelfHealingEngine
} from "../../../src/core/runtime/RuntimeSelfHealingEngine";


import {
    RuntimeHealingAutonomousLoop
} from "../../../src/core/runtime/RuntimeHealingAutonomousLoop";


import {
    RuntimeHealingCommandService
} from "../../../src/core/runtime/RuntimeHealingCommandService";





console.log(
    "🚀 Runtime Healing Command Service Test"
);






const registry =
    new RuntimeRegistry();



const loop =
    new RuntimeHealingAutonomousLoop(

        new RuntimeHealingIntelligenceService(
            registry
        ),

        new RuntimeHealingMemoryAdapter(),

        new RuntimeHealingPatternAnalyzer(),

        new RuntimeHealingDecisionService(),

        new RuntimeHealingManager(

            registry,

            new RuntimeSelfHealingEngine()

        )

    );





const command =
    new RuntimeHealingCommandService(
        loop
    );







console.log(
    "\nSTEP 1: Command Status"
);



console.log(
    await command.status()
);







console.log(
    "\nSTEP 2: Command Analyze"
);



const analysis =
    await command.analyze();



console.log(
    analysis
);







console.log(
    "\nSTEP 3: Verify"
);



if(
    !analysis.insight
){

    throw new Error(
        "Missing runtime healing insight"
    );

}



console.log(
    "\nSTATUS: PASS"
);