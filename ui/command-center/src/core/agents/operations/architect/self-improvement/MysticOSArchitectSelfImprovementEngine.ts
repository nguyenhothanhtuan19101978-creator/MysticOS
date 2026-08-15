import type {
    MysticOSArchitectCapabilityAssessment
} from "./MysticOSArchitectCapabilityAssessment";

import type {
    MysticOSArchitectImprovementProposal,
    MysticOSImprovementType
} from "./MysticOSArchitectImprovementProposal";

export class MysticOSArchitectSelfImprovementEngine {

    assess(
        architectId:string,
        capabilityId:string,
        capabilityName:string,
        performanceScore:number,
        expectedScore:number,
        evidenceIds:string[]
    ):MysticOSArchitectCapabilityAssessment {

        const boundedPerformance =
            Math.max(
                0,
                Math.min(
                    100,
                    performanceScore
                )
            );

        const boundedExpected =
            Math.max(
                0,
                Math.min(
                    100,
                    expectedScore
                )
            );

        const gap =
            boundedExpected -
            boundedPerformance;

        let health:
            "STRONG" |
            "STABLE" |
            "DEGRADED" |
            "WEAK";

        if (
            boundedPerformance >= 90
        ){

            health =
                "STRONG";

        }
        else if (
            boundedPerformance >= 75
        ){

            health =
                "STABLE";

        }
        else if (
            boundedPerformance >= 50
        ){

            health =
                "DEGRADED";

        }
        else {

            health =
                "WEAK";

        }

        return {

            assessmentId:
                architectId +
                "-" +
                capabilityId +
                "-assessment-" +
                Date.now(),

            architectId,

            capabilityId,

            capabilityName,

            performanceScore:
                boundedPerformance,

            expectedScore:
                boundedExpected,

            gap,

            health,

            evidenceIds:[
                ...evidenceIds
            ],

            assessedAt:
                Date.now(),

            sealed:true

        };

    }

    propose(
        assessment:MysticOSArchitectCapabilityAssessment,
        improvementType:MysticOSImprovementType,
        currentBehavior:string,
        proposedBehavior:string,
        rationale:string,
        expectedBenefit:number,
        risk:number
    ):MysticOSArchitectImprovementProposal {

        if (
            !assessment.sealed
        ){

            throw new Error(
                "Only sealed assessments may create improvement proposals."
            );

        }

        return {

            proposalId:
                assessment.assessmentId +
                "-proposal-" +
                Date.now(),

            architectId:
                assessment.architectId,

            capabilityId:
                assessment.capabilityId,

            improvementType,

            currentBehavior,

            proposedBehavior,

            rationale,

            expectedBenefit:
                Math.max(
                    0,
                    Math.min(
                        100,
                        expectedBenefit
                    )
                ),

            risk:
                Math.max(
                    0,
                    Math.min(
                        100,
                        risk
                    )
                ),

            evidenceIds:[
                ...assessment.evidenceIds
            ],

            governanceStatus:
                "PENDING",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
