import { SpatialArchitectureValidator } from "../validation/SpatialArchitectureValidator";
import type { SpatialValidationEvidence } from "../validation/SpatialValidationEvidence";
import type { SpatialArchitectureRule } from "../validation/SpatialArchitectureRule";

export interface SpatialIntegrationResult {
    success: boolean;
    evidence: SpatialValidationEvidence;
}


export class SpatialEngineIntegrationTest {

    private readonly validator:
        SpatialArchitectureValidator;


    constructor() {

        this.validator =
            new SpatialArchitectureValidator();

    }


    execute(
        rules:
            SpatialArchitectureRule[]
    ):
        SpatialIntegrationResult {


        const validationResult =
            this.validator.validate(
                rules
            );


        const evidence:
            SpatialValidationEvidence = {


            module:
                "MCK-SPACE-001.5",


            passed:
                validationResult.passed,


            checkedRules:
                rules.length,


            timestamp:
                Date.now()

        };


        return {

            success:
                validationResult.passed,


            evidence

        };

    }

}