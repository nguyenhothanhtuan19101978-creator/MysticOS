/**
 * MysticOS Runtime Healing Kernel Factory v1.5
 *
 * Creates complete Runtime Healing intelligence pipeline:
 *
 * Fault
 *   ↓
 * Intelligence
 *   ↓
 * Memory
 *   ↓
 * Pattern
 *   ↓
 * Decision
 *   ↓
 * Governance Intelligence
 *   ↓
 * Healing Manager
 *   ↓
 * Autonomous Loop
 *   ↓
 * Command Surface
 *   ↓
 * Kernel
 */


import {
    RuntimeRegistry
} from "./RuntimeRegistry";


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
    RuntimeHealingAutonomousLoop
} from "./RuntimeHealingAutonomousLoop";


import {
    RuntimeHealingKernelService
} from "./RuntimeHealingKernelService";


import {
    RuntimeSelfHealingEngine
} from "./RuntimeSelfHealingEngine";


import {
    RuntimeHealingCommandService
} from "./RuntimeHealingCommandService";


import {
    createGovernanceRuleEngine
} from "../governance/GovernanceBootstrap";







export function createRuntimeHealingKernelService(

    registry?:
        RuntimeRegistry

):
RuntimeHealingKernelService {





    if(!registry){

        registry =
            new RuntimeRegistry();

    }







    const intelligence =

        new RuntimeHealingIntelligenceService(

            registry

        );








    const memory =

        new RuntimeHealingMemoryAdapter();








    const patternAnalyzer =

        new RuntimeHealingPatternAnalyzer();








    const decisionService =

        new RuntimeHealingDecisionService();








    /**
     * Governance Intelligence Layer
     *
     * Runtime Healing does not own authority.
     * Governance Rule Engine decides.
     */

    const governanceEngine =

        createGovernanceRuleEngine();








    const governance =

        new RuntimeHealingGovernanceGate(

            governanceEngine

        );








    const selfHealingEngine =

        new RuntimeSelfHealingEngine(

            registry

        );








    const healingManager =

        new RuntimeHealingManager(

            registry,

            selfHealingEngine

        );








    const loop =

        new RuntimeHealingAutonomousLoop(

            intelligence,

            memory,

            patternAnalyzer,

            decisionService,

            governance,

            healingManager

        );








    const command =

        new RuntimeHealingCommandService(

            loop

        );








    return new RuntimeHealingKernelService(

        loop,

        command

    );


}