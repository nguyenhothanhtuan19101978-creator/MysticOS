# tools/dev/mck-operation-architect-055-dissent-resolution.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-055 ==="
Write-Host "Dual Architect Dissent Resolution & Consensus Formation"
Write-Host ""

$root = "src/core/agents/operations/architect/resolution"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/8] Create Resolution Contract"

@"
export type MysticOSArchitectResolutionStatus =
    | "RESOLVED"
    | "CONDITIONAL"
    | "UNCERTAIN"
    | "ARBITRATION_REQUIRED";

export interface MysticOSArchitectDissentResolution {

    resolutionId:string;

    pairId:string;

    dissentId:string;

    status:MysticOSArchitectResolutionStatus;

    acceptedProposition:string | null;

    rejectedProposition:string | null;

    evidenceIds:string[];

    unresolvedQuestions:string[];

    conditions:string[];

    rationale:string;

    confidence:number;

    arbitrationRequired:boolean;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectDissentResolution.ts" `
    -Encoding utf8

Write-Host "[2/8] Create Consensus Contract"

@"
export interface MysticOSArchitectConsensus {

    consensusId:string;

    pairId:string;

    resolutionId:string;

    proposition:string;

    supportingEvidenceIds:string[];

    conditions:string[];

    dissentPreserved:boolean;

    confidence:number;

    governanceReady:boolean;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectConsensus.ts" `
    -Encoding utf8

Write-Host "[3/8] Create Resolution Engine"

@"
import type {
    MysticOSArchitectDissent
} from "../adversarial/MysticOSArchitectDissent";

import type {
    MysticOSArchitectDissentResolution
} from "./MysticOSArchitectDissentResolution";

export class MysticOSArchitectDissentResolutionEngine {

    resolve(
        dissent:MysticOSArchitectDissent,
        additionalEvidenceIds:string[] = []
    ):MysticOSArchitectDissentResolution {

        if (
            !dissent.sealed
        ){

            throw new Error(
                "Unsealed dissent cannot be resolved."
            );

        }

        const evidenceIds =
            [
                ...new Set(
                    [
                        ...dissent.evidenceIds,
                        ...additionalEvidenceIds
                    ]
                )
            ];

        if (
            dissent.severity ===
            "CRITICAL"
        ){

            return {

                resolutionId:
                    dissent.dissentId +
                    "-resolution-" +
                    Date.now(),

                pairId:
                    dissent.pairId,

                dissentId:
                    dissent.dissentId,

                status:
                    "ARBITRATION_REQUIRED",

                acceptedProposition:
                    null,

                rejectedProposition:
                    null,

                evidenceIds,

                unresolvedQuestions:
                    [
                        "Critical dissent requires constitutional arbitration."
                    ],

                conditions:[],

                rationale:
                    "Critical disagreement cannot be closed by the architect pair alone.",

                confidence:
                    100,

                arbitrationRequired:
                    true,

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        if (
            evidenceIds.length ===
            0
        ){

            return {

                resolutionId:
                    dissent.dissentId +
                    "-resolution-" +
                    Date.now(),

                pairId:
                    dissent.pairId,

                dissentId:
                    dissent.dissentId,

                status:
                    "UNCERTAIN",

                acceptedProposition:
                    null,

                rejectedProposition:
                    null,

                evidenceIds:[],

                unresolvedQuestions:
                    [
                        "No authoritative evidence is available to resolve the dissent."
                    ],

                conditions:[],

                rationale:
                    "The system must not manufacture consensus without evidence.",

                confidence:
                    0,

                arbitrationRequired:
                    false,

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        if (
            dissent.severity ===
            "HIGH"
        ){

            return {

                resolutionId:
                    dissent.dissentId +
                    "-resolution-" +
                    Date.now(),

                pairId:
                    dissent.pairId,

                dissentId:
                    dissent.dissentId,

                status:
                    "CONDITIONAL",

                acceptedProposition:
                    "Proceed only under explicitly verified risk controls.",

                rejectedProposition:
                    null,

                evidenceIds,

                unresolvedQuestions:
                    [
                        "Validate all challenger risks before execution."
                    ],

                conditions:
                    [
                        "Reality evidence must remain current.",
                        "Rollback capability must be verified.",
                        "Governance review remains mandatory."
                    ],

                rationale:
                    "High dissent permits a conditional synthesis but does not eliminate the opposing reasoning trace.",

                confidence:
                    75,

                arbitrationRequired:
                    true,

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        return {

            resolutionId:
                dissent.dissentId +
                "-resolution-" +
                Date.now(),

            pairId:
                dissent.pairId,

            dissentId:
                dissent.dissentId,

            status:
                "RESOLVED",

            acceptedProposition:
                "Proceed with the advocate proposition while preserving challenger observations.",

            rejectedProposition:
                null,

            evidenceIds,

            unresolvedQuestions:[],

            conditions:
                dissent.severity ===
                "MEDIUM"

                    ? [
                        "Monitor identified challenger risks."
                    ]

                    : [],

            rationale:
                "The available evidence supports a bounded resolution while retaining dissent provenance.",

            confidence:
                dissent.severity ===
                "MEDIUM"
                    ? 72
                    : 84,

            arbitrationRequired:false,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectDissentResolutionEngine.ts" `
    -Encoding utf8

Write-Host "[4/8] Create Consensus Engine"

@"
import type {
    MysticOSArchitectDissentResolution
} from "./MysticOSArchitectDissentResolution";

import type {
    MysticOSArchitectConsensus
} from "./MysticOSArchitectConsensus";

export class MysticOSArchitectConsensusEngine {

    form(
        resolution:MysticOSArchitectDissentResolution
    ):MysticOSArchitectConsensus | null {

        if (
            !resolution.sealed
        ){

            throw new Error(
                "Unsealed resolution cannot form consensus."
            );

        }

        if (
            resolution.status ===
            "ARBITRATION_REQUIRED"
        ){

            return null;

        }

        if (
            resolution.status ===
            "UNCERTAIN"
        ){

            return null;

        }

        if (
            !resolution.acceptedProposition
        ){

            return null;

        }

        return {

            consensusId:
                resolution.resolutionId +
                "-consensus-" +
                Date.now(),

            pairId:
                resolution.pairId,

            resolutionId:
                resolution.resolutionId,

            proposition:
                resolution.acceptedProposition,

            supportingEvidenceIds:
                [
                    ...resolution.evidenceIds
                ],

            conditions:
                [
                    ...resolution.conditions
                ],

            dissentPreserved:
                true,

            confidence:
                resolution.confidence,

            governanceReady:
                true,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectConsensusEngine.ts" `
    -Encoding utf8

Write-Host "[5/8] Create Resolution Boundary"

@"
import type {
    MysticOSArchitectDissentResolution
} from "./MysticOSArchitectDissentResolution";

export class MysticOSArchitectResolutionBoundary {

    validate(
        resolution:MysticOSArchitectDissentResolution
    ){

        if (
            !resolution.sealed
        ){

            return {

                allowed:false,

                reason:
                    "Resolution is not sealed."

            };

        }

        if (
            resolution.status ===
            "ARBITRATION_REQUIRED"
        ){

            return {

                allowed:true,

                reason:
                    "Resolution may enter constitutional arbitration."

            };

        }

        if (
            resolution.status ===
            "UNCERTAIN"
        ){

            return {

                allowed:false,

                reason:
                    "Insufficient evidence for consensus."

            };

        }

        if (
            resolution.evidenceIds.length ===
            0
        ){

            return {

                allowed:false,

                reason:
                    "Consensus requires evidence provenance."

            };

        }

        return {

            allowed:true,

            reason:
                "Resolution has sufficient provenance for governance review."

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectResolutionBoundary.ts" `
    -Encoding utf8

Write-Host "[6/8] Create Registry"

@"
import type {
    MysticOSArchitectDissentResolution
} from "./MysticOSArchitectDissentResolution";

export class MysticOSArchitectResolutionRegistry {

    private readonly resolutions =
        new Map<
            string,
            MysticOSArchitectDissentResolution
        >();

    register(
        resolution:MysticOSArchitectDissentResolution
    ){

        if (
            !resolution.sealed
        ){

            throw new Error(
                "Only sealed resolutions may be registered."
            );

        }

        this.resolutions.set(
            resolution.resolutionId,
            resolution
        );

        return resolution;

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.resolutions.values()
        ].filter(
            resolution =>
                resolution.pairId ===
                pairId
        );

    }

    getArbitrationRequired(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            resolution =>
                resolution.arbitrationRequired
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectResolutionRegistry.ts" `
    -Encoding utf8

Write-Host "[7/8] Create Consensus Registry"

@"
import type {
    MysticOSArchitectConsensus
} from "./MysticOSArchitectConsensus";

export class MysticOSArchitectConsensusRegistry {

    private readonly consensus =
        new Map<
            string,
            MysticOSArchitectConsensus
        >();

    register(
        consensus:MysticOSArchitectConsensus
    ){

        if (
            !consensus.sealed
        ){

            throw new Error(
                "Only sealed consensus may be registered."
            );

        }

        this.consensus.set(
            consensus.consensusId,
            consensus
        );

        return consensus;

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.consensus.values()
        ].filter(
            item =>
                item.pairId ===
                pairId
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectConsensusRegistry.ts" `
    -Encoding utf8

Write-Host "[8/8] Create Tests"

@"
import {
    MysticOSArchitectDissentResolutionEngine
} from "../MysticOSArchitectDissentResolutionEngine";

import {
    MysticOSArchitectConsensusEngine
} from "../MysticOSArchitectConsensusEngine";

import {
    MysticOSArchitectResolutionBoundary
} from "../MysticOSArchitectResolutionBoundary";

import {
    MysticOSArchitectResolutionRegistry
} from "../MysticOSArchitectResolutionRegistry";

import {
    MysticOSArchitectConsensusRegistry
} from "../MysticOSArchitectConsensusRegistry";

export function MysticOSArchitectDissentResolutionTest(){

    const resolver =
        new MysticOSArchitectDissentResolutionEngine();

    const consensusEngine =
        new MysticOSArchitectConsensusEngine();

    const boundary =
        new MysticOSArchitectResolutionBoundary();

    const resolutionRegistry =
        new MysticOSArchitectResolutionRegistry();

    const consensusRegistry =
        new MysticOSArchitectConsensusRegistry();

    const mediumDissent = {

        dissentId:
            "dissent-medium",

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
            "Rollback may be incomplete.",

        evidenceIds:
            [
                "evidence-001"
            ],

        unresolved:true,

        requiresArbitration:false,

        createdAt:
            Date.now(),

        sealed:true

    };

    const resolved =
        resolver.resolve(
            mediumDissent
        );

    resolutionRegistry.register(
        resolved
    );

    if (
        resolved.status !==
        "RESOLVED"
    ){

        throw new Error(
            "Medium dissent should resolve when evidence exists."
        );

    }

    if (
        !boundary.validate(
            resolved
        ).allowed
    ){

        throw new Error(
            "Valid resolution should pass the governance boundary."
        );

    }

    const consensus =
        consensusEngine.form(
            resolved
        );

    if (
        consensus ===
        null
    ){

        throw new Error(
            "Resolved dissent should form consensus."
        );

    }

    consensusRegistry.register(
        consensus
    );

    if (
        !consensus.dissentPreserved
    ){

        throw new Error(
            "Consensus must preserve dissent provenance."
        );

    }

    if (
        consensus.supportingEvidenceIds.length ===
        0
    ){

        throw new Error(
            "Consensus requires evidence provenance."
        );

    }

    const highDissent = {

        ...mediumDissent,

        dissentId:
            "dissent-high",

        severity:
            "HIGH" as const,

        requiresArbitration:true

    };

    const conditional =
        resolver.resolve(
            highDissent
        );

    resolutionRegistry.register(
        conditional
    );

    if (
        conditional.status !==
        "CONDITIONAL"
    ){

        throw new Error(
            "High dissent should create conditional resolution."
        );

    }

    if (
        !conditional.arbitrationRequired
    ){

        throw new Error(
            "High dissent must remain subject to arbitration."
        );

    }

    const criticalDissent = {

        ...mediumDissent,

        dissentId:
            "dissent-critical",

        severity:
            "CRITICAL" as const,

        requiresArbitration:true

    };

    const arbitration =
        resolver.resolve(
            criticalDissent
        );

    resolutionRegistry.register(
        arbitration
    );

    if (
        arbitration.status !==
        "ARBITRATION_REQUIRED"
    ){

        throw new Error(
            "Critical dissent must require arbitration."
        );

    }

    if (
        consensusEngine.form(
            arbitration
        ) !==
        null
    ){

        throw new Error(
            "Critical dissent cannot form autonomous consensus."
        );

    }

    const uncertainDissent = {

        ...mediumDissent,

        dissentId:
            "dissent-uncertain",

        evidenceIds:[]

    };

    const uncertain =
        resolver.resolve(
            uncertainDissent
        );

    resolutionRegistry.register(
        uncertain
    );

    if (
        uncertain.status !==
        "UNCERTAIN"
    ){

        throw new Error(
            "Evidence-free dissent must remain uncertain."
        );

    }

    if (
        consensusEngine.form(
            uncertain
        ) !==
        null
    ){

        throw new Error(
            "Uncertain dissent cannot form consensus."
        );

    }

    if (
        resolutionRegistry
            .getArbitrationRequired(
                "pair-001"
            )
            .length !==
        2
    ){

        throw new Error(
            "Arbitration resolution registry is incorrect."
        );

    }

    if (
        consensusRegistry
            .getForPair(
                "pair-001"
            )
            .length !==
        1
    ){

        throw new Error(
            "Consensus registry is incorrect."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-055 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectDissentResolution.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[VALIDATION] TypeScript"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-055"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-055 Complete."
Write-Host ""