# tools/dev/mck-operation-architect-040-autonomous-improvement.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-040 ==="
Write-Host "Autonomous Improvement Loop"
Write-Host ""

$root = "src/core/agents/operations/architect/improvement"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/8] Create Improvement Opportunity"

@"
export type MysticOSArchitectImprovementOpportunityType =
    | "REGRESSION"
    | "REPEATED_DISSENT"
    | "LOW_CONFIDENCE"
    | "PERFORMANCE_GAP"
    | "REPEATED_SUCCESS";

export interface MysticOSArchitectImprovementOpportunity {

    opportunityId:string;

    pairId:string;

    capabilityId:string;

    type:MysticOSArchitectImprovementOpportunityType;

    description:string;

    evidenceIds:string[];

    confidence:number;

    priority:number;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectImprovementOpportunity.ts" `
    -Encoding utf8

Write-Host "[2/8] Create Improvement Proposal"

@"
export interface MysticOSArchitectImprovementProposal {

    proposalId:string;

    opportunityId:string;

    pairId:string;

    capabilityId:string;

    objective:string;

    expectedImprovement:number;

    evidenceIds:string[];

    riskScore:number;

    proposedBy:string[];

    requiresDeliberation:boolean;

    requiresGovernance:boolean;

    status:
        "PROPOSED"
        | "DELIBERATION_REQUIRED"
        | "GOVERNANCE_REQUIRED"
        | "EXECUTION_READY"
        | "BLOCKED";

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectImprovementProposal.ts" `
    -Encoding utf8

Write-Host "[3/8] Create Opportunity Detector"

@"
import type {
    MysticOSArchitectImprovementOpportunity
} from "./MysticOSArchitectImprovementOpportunity";

export class MysticOSArchitectImprovementOpportunityDetector {

    detect(
        pairId:string,
        capabilityId:string,
        inputs:{
            regressions:number;
            dissentCount:number;
            confidence:number;
            performanceGap:number;
            successCount:number;
        }
    ):MysticOSArchitectImprovementOpportunity[] {

        const opportunities:
            MysticOSArchitectImprovementOpportunity[] = [];

        if (
            inputs.regressions > 0
        ){

            opportunities.push({

                opportunityId:
                    pairId +
                    "-" +
                    capabilityId +
                    "-regression",

                pairId,

                capabilityId,

                type:
                    "REGRESSION",

                description:
                    "Observed regression requires architectural improvement.",

                evidenceIds:[],

                confidence:
                    90,

                priority:
                    100,

                createdAt:
                    Date.now(),

                sealed:true

            });

        }

        if (
            inputs.dissentCount >= 2
        ){

            opportunities.push({

                opportunityId:
                    pairId +
                    "-" +
                    capabilityId +
                    "-dissent",

                pairId,

                capabilityId,

                type:
                    "REPEATED_DISSENT",

                description:
                    "Repeated architect disagreement indicates an unresolved architectural issue.",

                evidenceIds:[],

                confidence:
                    85,

                priority:
                    80,

                createdAt:
                    Date.now(),

                sealed:true

            });

        }

        if (
            inputs.confidence < 60
        ){

            opportunities.push({

                opportunityId:
                    pairId +
                    "-" +
                    capabilityId +
                    "-confidence",

                pairId,

                capabilityId,

                type:
                    "LOW_CONFIDENCE",

                description:
                    "Architect confidence is insufficient for reliable autonomous decisions.",

                evidenceIds:[],

                confidence:
                    90,

                priority:
                    70,

                createdAt:
                    Date.now(),

                sealed:true

            });

        }

        if (
            inputs.performanceGap > 0
        ){

            opportunities.push({

                opportunityId:
                    pairId +
                    "-" +
                    capabilityId +
                    "-performance",

                pairId,

                capabilityId,

                type:
                    "PERFORMANCE_GAP",

                description:
                    "Observed capability performance remains below target.",

                evidenceIds:[],

                confidence:
                    80,

                priority:
                    60,

                createdAt:
                    Date.now(),

                sealed:true

            });

        }

        if (
            inputs.successCount >= 3
        ){

            opportunities.push({

                opportunityId:
                    pairId +
                    "-" +
                    capabilityId +
                    "-success",

                pairId,

                capabilityId,

                type:
                    "REPEATED_SUCCESS",

                description:
                    "Repeated verified success indicates an opportunity to formalize an improvement pattern.",

                evidenceIds:[],

                confidence:
                    85,

                priority:
                    50,

                createdAt:
                    Date.now(),

                sealed:true

            });

        }

        return opportunities.sort(
            (
                a,
                b
            ) =>
                b.priority -
                a.priority
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectImprovementOpportunityDetector.ts" `
    -Encoding utf8

Write-Host "[4/8] Create Autonomous Proposal Engine"

@"
import type {
    MysticOSArchitectImprovementOpportunity
} from "./MysticOSArchitectImprovementOpportunity";

import type {
    MysticOSArchitectImprovementProposal
} from "./MysticOSArchitectImprovementProposal";

export class MysticOSArchitectAutonomousImprovementEngine {

    propose(
        opportunity:MysticOSArchitectImprovementOpportunity,
        architects:string[]
    ):MysticOSArchitectImprovementProposal {

        if (
            !opportunity.sealed
        ){

            throw new Error(
                "Unsealed opportunity cannot generate an improvement proposal."
            );

        }

        if (
            architects.length !== 2
        ){

            throw new Error(
                "Autonomous improvement requires exactly two architects."
            );

        }

        if (
            architects[0] ===
            architects[1]
        ){

            throw new Error(
                "Improvement pair must contain distinct architects."
            );

        }

        return {

            proposalId:
                opportunity.opportunityId +
                "-proposal-" +
                Date.now(),

            opportunityId:
                opportunity.opportunityId,

            pairId:
                opportunity.pairId,

            capabilityId:
                opportunity.capabilityId,

            objective:
                opportunity.description,

            expectedImprovement:
                opportunity.priority,

            evidenceIds:
                opportunity.evidenceIds,

            riskScore:
                100 -
                opportunity.confidence,

            proposedBy:
                architects,

            requiresDeliberation:
                true,

            requiresGovernance:
                true,

            status:
                "DELIBERATION_REQUIRED",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectAutonomousImprovementEngine.ts" `
    -Encoding utf8

Write-Host "[5/8] Create Improvement Governance Boundary"

@"
import type {
    MysticOSArchitectImprovementProposal
} from "./MysticOSArchitectImprovementProposal";

export class MysticOSArchitectImprovementGovernanceBoundary {

    evaluate(
        proposal:MysticOSArchitectImprovementProposal,
        deliberationOutcome:
            "CONSENSUS"
            | "DISSENT"
            | "INCONCLUSIVE"
    ){

        if (
            !proposal.sealed
        ){

            throw new Error(
                "Unsealed improvement proposal cannot enter governance."
            );

        }

        if (
            deliberationOutcome !==
            "CONSENSUS"
        ){

            return {

                allowed:
                    false,

                status:
                    "BLOCKED",

                reason:
                    deliberationOutcome ===
                    "DISSENT"
                        ? "Architect dissent blocks autonomous improvement."
                        : "Incomplete deliberation blocks autonomous improvement."

            };

        }

        return {

            allowed:
                true,

            status:
                "GOVERNANCE_REQUIRED",

            reason:
                "Architect consensus permits governance review but does not bypass it."

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectImprovementGovernanceBoundary.ts" `
    -Encoding utf8

Write-Host "[6/8] Create Improvement Registry"

@"
import type {
    MysticOSArchitectImprovementOpportunity
} from "./MysticOSArchitectImprovementOpportunity";

import type {
    MysticOSArchitectImprovementProposal
} from "./MysticOSArchitectImprovementProposal";

export class MysticOSArchitectImprovementRegistry {

    private readonly opportunities =
        new Map<
            string,
            MysticOSArchitectImprovementOpportunity
        >();

    private readonly proposals =
        new Map<
            string,
            MysticOSArchitectImprovementProposal
        >();

    registerOpportunity(
        opportunity:MysticOSArchitectImprovementOpportunity
    ){

        if (
            !opportunity.sealed
        ){

            throw new Error(
                "Only sealed opportunities may be registered."
            );

        }

        this.opportunities.set(
            opportunity.opportunityId,
            opportunity
        );

        return opportunity;

    }

    registerProposal(
        proposal:MysticOSArchitectImprovementProposal
    ){

        if (
            !proposal.sealed
        ){

            throw new Error(
                "Only sealed proposals may be registered."
            );

        }

        this.proposals.set(
            proposal.proposalId,
            proposal
        );

        return proposal;

    }

    getOpportunities(
        pairId:string,
        capabilityId:string
    ){

        return [
            ...this.opportunities.values()
        ].filter(
            opportunity =>
                opportunity.pairId === pairId &&
                opportunity.capabilityId === capabilityId
        );

    }

    getProposals(
        pairId:string
    ){

        return [
            ...this.proposals.values()
        ].filter(
            proposal =>
                proposal.pairId === pairId
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectImprovementRegistry.ts" `
    -Encoding utf8

Write-Host "[7/8] Create Autonomous Improvement Tests"

@"
import {
    MysticOSArchitectImprovementOpportunityDetector
} from "../MysticOSArchitectImprovementOpportunityDetector";

import {
    MysticOSArchitectAutonomousImprovementEngine
} from "../MysticOSArchitectAutonomousImprovementEngine";

import {
    MysticOSArchitectImprovementGovernanceBoundary
} from "../MysticOSArchitectImprovementGovernanceBoundary";

import {
    MysticOSArchitectImprovementRegistry
} from "../MysticOSArchitectImprovementRegistry";

export function MysticOSArchitectAutonomousImprovementTest(){

    const detector =
        new MysticOSArchitectImprovementOpportunityDetector();

    const engine =
        new MysticOSArchitectAutonomousImprovementEngine();

    const governance =
        new MysticOSArchitectImprovementGovernanceBoundary();

    const registry =
        new MysticOSArchitectImprovementRegistry();

    const opportunities =
        detector.detect(

            "pair-001",

            "reasoning",

            {

                regressions:
                    1,

                dissentCount:
                    3,

                confidence:
                    82,

                performanceGap:
                    15,

                successCount:
                    4

            }

        );

    if (
        opportunities.length !==
        4
    ){

        throw new Error(
            "Improvement detector must identify all active improvement signals."
        );

    }

    const highestPriority =
        opportunities[0];

    if (
        highestPriority.type !==
        "REGRESSION"
    ){

        throw new Error(
            "Regression must receive the highest improvement priority."
        );

    }

    for (
        const opportunity
        of opportunities
    ){

        registry.registerOpportunity(
            opportunity
        );

    }

    const proposal =
        engine.propose(

            highestPriority,

            [
                "architect-A",
                "architect-B"
            ]

        );

    registry.registerProposal(
        proposal
    );

    if (
        !proposal.requiresDeliberation
    ){

        throw new Error(
            "Autonomous improvement must require dual-agent deliberation."
        );

    }

    if (
        !proposal.requiresGovernance
    ){

        throw new Error(
            "Autonomous improvement must require governance."
        );

    }

    if (
        proposal.status !==
        "DELIBERATION_REQUIRED"
    ){

        throw new Error(
            "New autonomous improvement must begin in deliberation."
        );

    }

    const dissent =
        governance.evaluate(
            proposal,
            "DISSENT"
        );

    if (
        dissent.allowed
    ){

        throw new Error(
            "Dissent must block autonomous improvement."
        );

    }

    const incomplete =
        governance.evaluate(
            proposal,
            "INCONCLUSIVE"
        );

    if (
        incomplete.allowed
    ){

        throw new Error(
            "Incomplete deliberation must block autonomous improvement."
        );

    }

    const consensus =
        governance.evaluate(
            proposal,
            "CONSENSUS"
        );

    if (
        !consensus.allowed
    ){

        throw new Error(
            "Consensus must permit governance progression."
        );

    }

    if (
        consensus.status !==
        "GOVERNANCE_REQUIRED"
    ){

        throw new Error(
            "Architect consensus must still stop at governance."
        );

    }

    const registeredProposals =
        registry.getProposals(
            "pair-001"
        );

    if (
        registeredProposals.length !==
        1
    ){

        throw new Error(
            "Improvement proposal must be registered."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-040 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectAutonomousImprovement.test.ts" `
    -Encoding utf8

Write-Host "[8/8] Build Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-040 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-040 Complete."
Write-Host ""