import {
    FounderEvolutionDirectionEngine
} from "../evolution/FounderEvolutionDirectionEngine";

import {
    FounderEvolutionGovernanceGate
} from "../evolution/FounderEvolutionGovernanceGate";

import {
    FounderEvolutionImpactEvidenceLayer
} from "../evolution/FounderEvolutionImpactEvidenceLayer";


export interface FounderEvolutionIntegrationResult {

    success: boolean;

    checks: string[];
}


export class FounderEvolutionFullIntegrationTest {


    run():
        FounderEvolutionIntegrationResult {


        const checks: string[] = [];


        const intent = {

            id:
                "evolution-001",

            domain:
                "ARCHITECTURE" as const,

            vision:
                "Preserve MysticOS long-term evolution",

            objective:
                "Maintain coherent architecture growth",

            priority:
                "HIGH" as const,

            authority:
                "FOUNDER" as const,

            timestamp:
                Date.now()
        };



        const directionEngine =
            new FounderEvolutionDirectionEngine();



        const direction =
            directionEngine.analyze(
                intent
            );


        if (
            direction.authority ===
            "FOUNDER"
        ) {

            checks.push(
                "Evolution direction generated"
            );
        }



        const governance =
            new FounderEvolutionGovernanceGate();



        const governanceResult =
            governance.evaluate(
                direction
            );


        if (
            governanceResult.accepted
        ) {

            checks.push(
                "Evolution governance accepted"
            );
        }



        const evidence =
            new FounderEvolutionImpactEvidenceLayer();



        evidence.record({

            id:
                "impact-001",

            evolutionIntentId:
                intent.id,

            impactType:
                "ARCHITECTURE_CHANGE",

            description:
                "Founder evolution impact recorded",

            authority:
                "FOUNDER",

            timestamp:
                Date.now()
        });



        if (
            evidence.getEvidence().length > 0
        ) {

            checks.push(
                "Evolution evidence stored"
            );
        }



        return {

            success:
                checks.length === 3,

            checks

        };
    }
}