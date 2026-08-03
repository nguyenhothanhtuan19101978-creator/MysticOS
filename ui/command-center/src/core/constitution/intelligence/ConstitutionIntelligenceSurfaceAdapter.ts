/**
 * MysticOS Constitution Intelligence
 *
 * Constitution Intelligence Surface Adapter v1.0
 *
 * Responsibility:
 * - Connect Constitution Evidence
 * - Execute Interpretation
 * - Produce Command Center Surface state
 *
 * Boundary:
 * - Read only
 * - No mutation
 * - No governance decision
 * - No healing execution
 */

import {
    ConstitutionInterpretationService
} from "./ConstitutionInterpretationService";

import type {
    ConstitutionEvidenceInput
} from "./ConstitutionInterpretationService";

import type {
    ConstitutionInsight
} from "./ConstitutionInsight";



export interface ConstitutionIntelligenceSurfaceState {


    module:
        "CONSTITUTION_INTELLIGENCE_SURFACE";


    governanceState:
        string;


    confidence:
        number;


    evidenceId:
        string;


    observation:
        string;


    insight:
        ConstitutionInsight;


    readonly:
        true;


    updatedAt:
        number;
}



export class ConstitutionIntelligenceSurfaceAdapter {


    private readonly interpreter:
        ConstitutionInterpretationService;



    constructor() {

        this.interpreter =
            new ConstitutionInterpretationService();
    }



    public createSurface(
        evidence: ConstitutionEvidenceInput
    ): ConstitutionIntelligenceSurfaceState {


        const insight =
            this.interpreter.interpret(
                evidence
            );


        return {

            module:
                "CONSTITUTION_INTELLIGENCE_SURFACE",


            governanceState:
                evidence.status,


            confidence:
                evidence.confidence,


            evidenceId:
                evidence.evidenceId,


            observation:
                insight.summary,


            insight,


            readonly:
                true,


            updatedAt:
                Date.now()
        };
    }
}