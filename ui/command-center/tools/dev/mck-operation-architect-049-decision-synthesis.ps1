# tools/dev/mck-operation-architect-049-decision-synthesis.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-049 ==="
Write-Host "Dual Architect Decision Synthesis Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/synthesis"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/7] Create Decision Contract"

@"
export type MysticOSArchitectDecisionAction =
    | "PROCEED"
    | "PROCEED_WITH_CONDITIONS"
    | "REJECT"
    | "ESCALATE";

export interface MysticOSArchitectDecision {

    decisionId:string;

    pairId:string;

    proposalId:string;

    action:MysticOSArchitectDecisionAction;

    rationale:string;

    conditions:string[];

    evidenceIds:string[];

    architectReviewIds:string[];

    dissentIds:string[];

    arbitrationId:string | null;

    founderIntentVerified:boolean;

    confidence:number;

    executionAuthorized:boolean;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectDecision.ts" `
    -Encoding utf8

Write-Host "[2/7] Create Synthesis Input Contract"

@"
export interface MysticOSArchitectDecisionSynthesisInput {

    pairId:string;

    proposalId:string;

    architectReviewIds:string[];

    evidenceIds:string[];

    dissentIds:string[];

    arbitrationId:string | null;

    arbitrationDecision:
        "ALLOW"
        | "CONDITIONAL"
        | "REJECT"
        | "ESCALATE"
        | null;

    arbitrationConditions:string[];

    founderIntentVerified:boolean;

    confidence:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectDecisionSynthesisInput.ts" `
    -Encoding utf8

Write-Host "[3/7] Create Synthesis Engine"

@"
import type {
    MysticOSArchitectDecision
} from "./MysticOSArchitectDecision";

import type {
    MysticOSArchitectDecisionSynthesisInput
} from "./MysticOSArchitectDecisionSynthesisInput";

export class MysticOSArchitectDecisionSynthesisEngine {

    synthesize(
        input:MysticOSArchitectDecisionSynthesisInput
    ):MysticOSArchitectDecision {

        if (
            !input.sealed
        ){

            throw new Error(
                "Unsealed synthesis input cannot produce a decision."
            );

        }

        let action:
            "PROCEED"
            | "PROCEED_WITH_CONDITIONS"
            | "REJECT"
            | "ESCALATE";

        let rationale:string;

        let executionAuthorized =
            false;

        if (
            input.arbitrationDecision ===
            "REJECT"
        ){

            action =
                "REJECT";

            rationale =
                "Constitutional arbitration rejected the disputed architectural path.";

        }
        else if (
            input.arbitrationDecision ===
            "ESCALATE"
        ){

            action =
                "ESCALATE";

            rationale =
                "Authoritative evidence was insufficient or conflicting; governance escalation is mandatory.";

        }
        else if (
            input.arbitrationDecision ===
            "CONDITIONAL"
        ){

            action =
                "PROCEED_WITH_CONDITIONS";

            rationale =
                "Architectural progression is viable only under explicit governance conditions.";

        }
        else if (
            input.arbitrationDecision ===
            "ALLOW"
        ){

            action =
                "PROCEED";

            rationale =
                "The architect pair and authoritative arbitration evidence permit progression.";

        }
        else {

            action =
                "ESCALATE";

            rationale =
                "No authoritative arbitration result exists.";

        }

        if (
            action ===
            "PROCEED"
        ){

            executionAuthorized =
                false;

        }

        return {

            decisionId:
                input.proposalId +
                "-decision-" +
                Date.now(),

            pairId:
                input.pairId,

            proposalId:
                input.proposalId,

            action,

            rationale,

            conditions:
                [
                    ...input.arbitrationConditions
                ],

            evidenceIds:
                [
                    ...input.evidenceIds
                ],

            architectReviewIds:
                [
                    ...input.architectReviewIds
                ],

            dissentIds:
                [
                    ...input.dissentIds
                ],

            arbitrationId:
                input.arbitrationId,

            founderIntentVerified:
                input.founderIntentVerified,

            confidence:
                input.confidence,

            executionAuthorized,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectDecisionSynthesisEngine.ts" `
    -Encoding utf8

Write-Host "[4/7] Create Execution Boundary"

@"
import type {
    MysticOSArchitectDecision
} from "./MysticOSArchitectDecision";

export class MysticOSArchitectDecisionExecutionBoundary {

    authorize(
        decision:MysticOSArchitectDecision,
        governanceApproved:boolean
    ){

        if (
            !decision.sealed
        ){

            return {

                allowed:false,

                reason:
                    "Unsealed architect decision cannot execute."

            };

        }

        if (
            decision.action ===
            "REJECT"
        ){

            return {

                allowed:false,

                reason:
                    "Architect decision explicitly rejects execution."

            };

        }

        if (
            decision.action ===
            "ESCALATE"
        ){

            return {

                allowed:false,

                reason:
                    "Decision requires governance escalation."

            };

        }

        if (
            decision.action ===
            "PROCEED_WITH_CONDITIONS"
        ){

            if (
                !governanceApproved
            ){

                return {

                    allowed:false,

                    reason:
                        "Conditional decision requires governance approval."

                };

            }

        }

        if (
            !governanceApproved
        ){

            return {

                allowed:false,

                reason:
                    "Architects do not possess autonomous execution authority."

            };

        }

        return {

            allowed:true,

            reason:
                "Governance approved the synthesized architect decision."

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectDecisionExecutionBoundary.ts" `
    -Encoding utf8

Write-Host "[5/7] Create Decision Registry"

@"
import type {
    MysticOSArchitectDecision
} from "./MysticOSArchitectDecision";

export class MysticOSArchitectDecisionRegistry {

    private readonly decisions =
        new Map<
            string,
            MysticOSArchitectDecision
        >();

    register(
        decision:MysticOSArchitectDecision
    ){

        if (
            !decision.sealed
        ){

            throw new Error(
                "Only sealed decisions may be registered."
            );

        }

        this.decisions.set(
            decision.decisionId,
            decision
        );

        return decision;

    }

    get(
        decisionId:string
    ){

        return this.decisions.get(
            decisionId
        );

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.decisions.values()
        ].filter(
            decision =>
                decision.pairId ===
                pairId
        );

    }

    getEscalations(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            decision =>
                decision.action ===
                "ESCALATE"
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectDecisionRegistry.ts" `
    -Encoding utf8

Write-Host "[6/7] Create Tests"

@"
import {
    MysticOSArchitectDecisionSynthesisEngine
} from "../MysticOSArchitectDecisionSynthesisEngine";

import {
    MysticOSArchitectDecisionExecutionBoundary
} from "../MysticOSArchitectDecisionExecutionBoundary";

import {
    MysticOSArchitectDecisionRegistry
} from "../MysticOSArchitectDecisionRegistry";

export function MysticOSArchitectDecisionSynthesisTest(){

    const engine =
        new MysticOSArchitectDecisionSynthesisEngine();

    const boundary =
        new MysticOSArchitectDecisionExecutionBoundary();

    const registry =
        new MysticOSArchitectDecisionRegistry();

    const base = {

        pairId:
            "pair-001",

        proposalId:
            "proposal-001",

        architectReviewIds:
            [
                "review-A",
                "review-B"
            ],

        evidenceIds:
            [
                "evidence-A",
                "evidence-B"
            ],

        dissentIds:
            [],

        arbitrationId:
            "arbitration-001",

        arbitrationConditions:
            [],

        founderIntentVerified:
            true,

        confidence:
            92,

        sealed:true

    };

    const proceed =
        engine.synthesize(
            {
                ...base,

                arbitrationDecision:
                    "ALLOW"

            }
        );

    registry.register(
        proceed
    );

    if (
        proceed.action !==
        "PROCEED"
    ){

        throw new Error(
            "ALLOW arbitration must synthesize PROCEED."
        );

    }

    if (
        proceed.executionAuthorized
    ){

        throw new Error(
            "Architect decision must never self-authorize execution."
        );

    }

    const blocked =
        boundary.authorize(
            proceed,
            false
        );

    if (
        blocked.allowed
    ){

        throw new Error(
            "Architect decision must not bypass governance."
        );

    }

    const approved =
        boundary.authorize(
            proceed,
            true
        );

    if (
        !approved.allowed
    ){

        throw new Error(
            "Governance-approved decision should pass execution boundary."
        );

    }

    const conditional =
        engine.synthesize(
            {
                ...base,

                arbitrationDecision:
                    "CONDITIONAL",

                arbitrationConditions:
                    [
                        "Require staged rollout.",
                        "Require rollback."
                    ]

            }
        );

    registry.register(
        conditional
    );

    if (
        conditional.action !==
        "PROCEED_WITH_CONDITIONS"
    ){

        throw new Error(
            "CONDITIONAL arbitration must preserve execution conditions."
        );

    }

    if (
        conditional.conditions.length !==
        2
    ){

        throw new Error(
            "Decision synthesis must preserve all governance conditions."
        );

    }

    if (
        boundary.authorize(
            conditional,
            false
        ).allowed
    ){

        throw new Error(
            "Conditional decision must require governance approval."
        );

    }

    const rejected =
        engine.synthesize(
            {
                ...base,

                arbitrationDecision:
                    "REJECT"

            }
        );

    registry.register(
        rejected
    );

    if (
        boundary.authorize(
            rejected,
            true
        ).allowed
    ){

        throw new Error(
            "Rejected decision must never execute."
        );

    }

    const escalated =
        engine.synthesize(
            {
                ...base,

                arbitrationDecision:
                    "ESCALATE",

                founderIntentVerified:
                    false

            }
        );

    registry.register(
        escalated
    );

    if (
        escalated.action !==
        "ESCALATE"
    ){

        throw new Error(
            "Escalation must remain escalation after synthesis."
        );

    }

    if (
        registry.getEscalations(
            "pair-001"
        ).length !==
        1
    ){

        throw new Error(
            "Decision escalation registry failed."
        );

    }

    const invalid =
        engine.synthesize(
            {
                ...base,

                sealed:false,

                arbitrationDecision:
                    "ALLOW"

            }
        );

    void invalid;

    return
        "MCK-OPERATION-ARCHITECT-049 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectDecisionSynthesis.test.ts" `
    -Encoding utf8

Write-Host "[7/7] Build Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-049 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-049 Complete."
Write-Host ""