# tools/dev/mck-operation-architect-056-decision-evidence.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-056 ==="
Write-Host "Dual Architect Decision Evidence & Governance Handoff"
Write-Host ""

$root = "src/core/agents/operations/architect/evidence"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/8] Create Decision Evidence Contract"

@"
export interface MysticOSArchitectDecisionEvidence {

    evidencePackageId:string;

    pairId:string;

    proposalId:string;

    advocateArgumentId:string;

    challengerArgumentId:string;

    dissentId:string;

    resolutionId:string;

    consensusId:string | null;

    evidenceIds:string[];

    conditions:string[];

    unresolvedQuestions:string[];

    dissentPreserved:boolean;

    governanceRequired:boolean;

    constitutionalArbitrationRequired:boolean;

    founderIntentVerificationRequired:boolean;

    rationale:string;

    confidence:number;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectDecisionEvidence.ts" `
    -Encoding utf8

Write-Host "[2/8] Create Governance Handoff Contract"

@"
export interface MysticOSArchitectGovernanceHandoff {

    handoffId:string;

    evidencePackageId:string;

    pairId:string;

    proposalId:string;

    governanceReason:string;

    evidenceIds:string[];

    conditions:string[];

    unresolvedQuestions:string[];

    arbitrationRequired:boolean;

    founderIntentVerificationRequired:boolean;

    architectAuthority:
        "ADVISORY_ONLY";

    executionAuthorized:boolean;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectGovernanceHandoff.ts" `
    -Encoding utf8

Write-Host "[3/8] Create Evidence Builder"

@"
import type {
    MysticOSArchitectDissent
} from "../adversarial/MysticOSArchitectDissent";

import type {
    MysticOSArchitectDissentResolution
} from "../resolution/MysticOSArchitectDissentResolution";

import type {
    MysticOSArchitectConsensus
} from "../resolution/MysticOSArchitectConsensus";

import type {
    MysticOSArchitectDecisionEvidence
} from "./MysticOSArchitectDecisionEvidence";

export class MysticOSArchitectDecisionEvidenceBuilder {

    build(
        dissent:MysticOSArchitectDissent,
        resolution:MysticOSArchitectDissentResolution,
        consensus:MysticOSArchitectConsensus | null
    ):MysticOSArchitectDecisionEvidence {

        if (
            !dissent.sealed ||
            !resolution.sealed
        ){

            throw new Error(
                "Dissent and resolution must be sealed."
            );

        }

        if (
            consensus !== null &&
            !consensus.sealed
        ){

            throw new Error(
                "Consensus must be sealed."
            );

        }

        if (
            resolution.dissentId !==
            dissent.dissentId
        ){

            throw new Error(
                "Resolution provenance does not match dissent."
            );

        }

        if (
            consensus !== null &&
            consensus.resolutionId !==
            resolution.resolutionId
        ){

            throw new Error(
                "Consensus provenance does not match resolution."
            );

        }

        const evidenceIds =
            [
                ...new Set(
                    [
                        ...dissent.evidenceIds,
                        ...resolution.evidenceIds,
                        ...(consensus?.supportingEvidenceIds ?? [])
                    ]
                )
            ];

        const arbitrationRequired =
            resolution.arbitrationRequired ||
            resolution.status ===
            "ARBITRATION_REQUIRED";

        const unresolvedQuestions =
            [
                ...resolution.unresolvedQuestions
            ];

        return {

            evidencePackageId:
                dissent.dissentId +
                "-evidence-" +
                Date.now(),

            pairId:
                dissent.pairId,

            proposalId:
                dissent.propositionId,

            advocateArgumentId:
                dissent.advocateArgumentId,

            challengerArgumentId:
                dissent.challengerArgumentId,

            dissentId:
                dissent.dissentId,

            resolutionId:
                resolution.resolutionId,

            consensusId:
                consensus?.consensusId ??
                null,

            evidenceIds,

            conditions:
                [
                    ...resolution.conditions
                ],

            unresolvedQuestions,

            dissentPreserved:
                true,

            governanceRequired:
                true,

            constitutionalArbitrationRequired:
                arbitrationRequired,

            founderIntentVerificationRequired:
                arbitrationRequired ||
                resolution.status ===
                "UNCERTAIN",

            rationale:
                resolution.rationale,

            confidence:
                resolution.confidence,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectDecisionEvidenceBuilder.ts" `
    -Encoding utf8

Write-Host "[4/8] Create Governance Handoff Builder"

@"
import type {
    MysticOSArchitectDecisionEvidence
} from "./MysticOSArchitectDecisionEvidence";

import type {
    MysticOSArchitectGovernanceHandoff
} from "./MysticOSArchitectGovernanceHandoff";

export class MysticOSArchitectGovernanceHandoffBuilder {

    build(
        evidence:MysticOSArchitectDecisionEvidence
    ):MysticOSArchitectGovernanceHandoff {

        if (
            !evidence.sealed
        ){

            throw new Error(
                "Decision evidence must be sealed."
            );

        }

        if (
            !evidence.governanceRequired
        ){

            throw new Error(
                "Governance handoff requires governance flag."
            );

        }

        return {

            handoffId:
                evidence.evidencePackageId +
                "-handoff-" +
                Date.now(),

            evidencePackageId:
                evidence.evidencePackageId,

            pairId:
                evidence.pairId,

            proposalId:
                evidence.proposalId,

            governanceReason:
                evidence.rationale,

            evidenceIds:
                [
                    ...evidence.evidenceIds
                ],

            conditions:
                [
                    ...evidence.conditions
                ],

            unresolvedQuestions:
                [
                    ...evidence.unresolvedQuestions
                ],

            arbitrationRequired:
                evidence.constitutionalArbitrationRequired,

            founderIntentVerificationRequired:
                evidence.founderIntentVerificationRequired,

            architectAuthority:
                "ADVISORY_ONLY",

            executionAuthorized:
                false,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectGovernanceHandoffBuilder.ts" `
    -Encoding utf8

Write-Host "[5/8] Create Evidence Boundary"

@"
import type {
    MysticOSArchitectDecisionEvidence
} from "./MysticOSArchitectDecisionEvidence";

export class MysticOSArchitectDecisionEvidenceBoundary {

    validate(
        evidence:MysticOSArchitectDecisionEvidence
    ){

        if (
            !evidence.sealed
        ){

            return {

                allowed:false,

                reason:
                    "Evidence package is not sealed."

            };

        }

        if (
            evidence.evidenceIds.length ===
            0
        ){

            return {

                allowed:false,

                reason:
                    "Decision evidence requires provenance."

            };

        }

        if (
            !evidence.dissentPreserved
        ){

            return {

                allowed:false,

                reason:
                    "Architect dissent must remain preserved."

            };

        }

        if (
            !evidence.governanceRequired
        ){

            return {

                allowed:false,

                reason:
                    "Architect decisions must pass governance."

            };

        }

        return {

            allowed:true,

            reason:
                "Decision evidence is valid for governance review."

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectDecisionEvidenceBoundary.ts" `
    -Encoding utf8

Write-Host "[6/8] Create Handoff Boundary"

@"
import type {
    MysticOSArchitectGovernanceHandoff
} from "./MysticOSArchitectGovernanceHandoff";

export class MysticOSArchitectGovernanceHandoffBoundary {

    validate(
        handoff:MysticOSArchitectGovernanceHandoff
    ){

        if (
            !handoff.sealed
        ){

            return {

                allowed:false,

                reason:
                    "Governance handoff is not sealed."

            };

        }

        if (
            handoff.architectAuthority !==
            "ADVISORY_ONLY"
        ){

            return {

                allowed:false,

                reason:
                    "Architect authority must remain advisory."

            };

        }

        if (
            handoff.executionAuthorized
        ){

            return {

                allowed:false,

                reason:
                    "Architects cannot authorize execution."

            };

        }

        return {

            allowed:true,

            reason:
                "Handoff is valid and governance remains authoritative."

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectGovernanceHandoffBoundary.ts" `
    -Encoding utf8

Write-Host "[7/8] Create Registry"

@"
import type {
    MysticOSArchitectGovernanceHandoff
} from "./MysticOSArchitectGovernanceHandoff";

export class MysticOSArchitectGovernanceHandoffRegistry {

    private readonly handoffs =
        new Map<
            string,
            MysticOSArchitectGovernanceHandoff
        >();

    register(
        handoff:MysticOSArchitectGovernanceHandoff
    ){

        if (
            !handoff.sealed
        ){

            throw new Error(
                "Only sealed governance handoffs may be registered."
            );

        }

        this.handoffs.set(
            handoff.handoffId,
            handoff
        );

        return handoff;

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.handoffs.values()
        ].filter(
            handoff =>
                handoff.pairId ===
                pairId
        );

    }

    getArbitrationRequired(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            handoff =>
                handoff.arbitrationRequired
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectGovernanceHandoffRegistry.ts" `
    -Encoding utf8

Write-Host "[8/8] Create Tests"

@"
import {
    MysticOSArchitectDecisionEvidenceBuilder
} from "../MysticOSArchitectDecisionEvidenceBuilder";

import {
    MysticOSArchitectGovernanceHandoffBuilder
} from "../MysticOSArchitectGovernanceHandoffBuilder";

import {
    MysticOSArchitectDecisionEvidenceBoundary
} from "../MysticOSArchitectDecisionEvidenceBoundary";

import {
    MysticOSArchitectGovernanceHandoffBoundary
} from "../MysticOSArchitectGovernanceHandoffBoundary";

import {
    MysticOSArchitectGovernanceHandoffRegistry
} from "../MysticOSArchitectGovernanceHandoffRegistry";

export function MysticOSArchitectDecisionEvidenceTest(){

    const evidenceBuilder =
        new MysticOSArchitectDecisionEvidenceBuilder();

    const handoffBuilder =
        new MysticOSArchitectGovernanceHandoffBuilder();

    const evidenceBoundary =
        new MysticOSArchitectDecisionEvidenceBoundary();

    const handoffBoundary =
        new MysticOSArchitectGovernanceHandoffBoundary();

    const registry =
        new MysticOSArchitectGovernanceHandoffRegistry();

    const dissent = {

        dissentId:
            "dissent-001",

        pairId:
            "pair-001",

        propositionId:
            "proposal-001",

        advocateArgumentId:
            "argument-a",

        challengerArgumentId:
            "argument-b",

        severity:
            "MEDIUM" as const,

        conflict:
            "Rollback risk.",

        counterexample:
            "Rollback capability may be incomplete.",

        evidenceIds:
            [
                "evidence-a",
                "evidence-b"
            ],

        unresolved:true,

        requiresArbitration:false,

        createdAt:
            Date.now(),

        sealed:true

    };

    const resolution = {

        resolutionId:
            "resolution-001",

        pairId:
            "pair-001",

        dissentId:
            "dissent-001",

        status:
            "RESOLVED" as const,

        acceptedProposition:
            "Proceed with staged rollout.",

        rejectedProposition:
            null,

        evidenceIds:
            [
                "evidence-resolution"
            ],

        unresolvedQuestions:[],

        conditions:
            [
                "Verify rollback capability."
            ],

        rationale:
            "Evidence supports bounded rollout.",

        confidence:
            84,

        arbitrationRequired:
            false,

        createdAt:
            Date.now(),

        sealed:true

    };

    const consensus = {

        consensusId:
            "consensus-001",

        pairId:
            "pair-001",

        resolutionId:
            "resolution-001",

        proposition:
            "Proceed with staged rollout.",

        supportingEvidenceIds:
            [
                "evidence-consensus"
            ],

        conditions:
            [
                "Verify rollback capability."
            ],

        dissentPreserved:
            true,

        confidence:
            84,

        governanceReady:
            true,

        createdAt:
            Date.now(),

        sealed:true

    };

    const evidence =
        evidenceBuilder.build(
            dissent,
            resolution,
            consensus
        );

    if (
        evidence.evidenceIds.length !==
        4
    ){

        throw new Error(
            "Evidence provenance aggregation is incorrect."
        );

    }

    if (
        !evidence.dissentPreserved
    ){

        throw new Error(
            "Dissent provenance must be preserved."
        );

    }

    if (
        !evidence.governanceRequired
    ){

        throw new Error(
            "Governance must remain required."
        );

    }

    if (
        !evidenceBoundary.validate(
            evidence
        ).allowed
    ){

        throw new Error(
            "Valid evidence package should pass boundary."
        );

    }

    const handoff =
        handoffBuilder.build(
            evidence
        );

    registry.register(
        handoff
    );

    if (
        handoff.architectAuthority !==
        "ADVISORY_ONLY"
    ){

        throw new Error(
            "Architect authority must remain advisory."
        );

    }

    if (
        handoff.executionAuthorized
    ){

        throw new Error(
            "Architects must never authorize execution."
        );

    }

    if (
        !handoffBoundary.validate(
            handoff
        ).allowed
    ){

        throw new Error(
            "Governance handoff should pass boundary."
        );

    }

    const criticalResolution = {

        ...resolution,

        resolutionId:
            "resolution-critical",

        status:
            "ARBITRATION_REQUIRED" as const,

        acceptedProposition:
            null,

        arbitrationRequired:
            true,

        unresolvedQuestions:
            [
                "Constitutional arbitration required."
            ]

    };

    const criticalEvidence =
        evidenceBuilder.build(
            {
                ...dissent,

                dissentId:
                    "dissent-critical",

                severity:
                    "CRITICAL" as const,

                requiresArbitration:true

            },
            criticalResolution,
            null
        );

    if (
        !criticalEvidence.constitutionalArbitrationRequired
    ){

        throw new Error(
            "Critical dissent must require constitutional arbitration."
        );

    }

    if (
        !criticalEvidence.founderIntentVerificationRequired
    ){

        throw new Error(
            "Critical arbitration must require Founder Intent verification."
        );

    }

    if (
        registry
            .getForPair(
                "pair-001"
            )
            .length !==
        1
    ){

        throw new Error(
            "Governance handoff registry is incorrect."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-056 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectDecisionEvidence.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[VALIDATION] TypeScript"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-056"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-056 Complete."
Write-Host ""