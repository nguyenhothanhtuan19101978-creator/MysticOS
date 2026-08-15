# tools/dev/mck-operation-architect-022-dual-identity.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-022 ==="
Write-Host "Dual Architect Identity & Role Boundary"
Write-Host ""

$root = "src/core/agents/operations/architect/dual"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/6] Create Role Contract"

@"
export type MysticOSArchitectRole =
    | "PROPOSER"
    | "CHALLENGER";

export type MysticOSArchitectAuthority =
    | "OBSERVE"
    | "PROPOSE"
    | "CHALLENGE"
    | "RECOMMEND";

export interface MysticOSArchitectRoleDefinition {

    role:MysticOSArchitectRole;

    mandate:string;

    authorities:MysticOSArchitectAuthority[];

    forbiddenAuthorities:MysticOSArchitectAuthority[];

    independenceRequired:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectRole.ts" `
    -Encoding utf8

Write-Host "[2/6] Create Identity Contract"

@"
import type {
    MysticOSArchitectRole
} from "./MysticOSArchitectRole";

export interface MysticOSArchitectIdentity {

    architectId:string;

    pairId:string;

    role:MysticOSArchitectRole;

    name:string;

    version:string;

    mandate:string;

    independentReasoning:boolean;

    createdAt:number;

}
"@ | Out-File `
    "$root/MysticOSArchitectIdentity.ts" `
    -Encoding utf8

Write-Host "[3/6] Create Role Boundary"

@"
import type {
    MysticOSArchitectAuthority,
    MysticOSArchitectRole
} from "./MysticOSArchitectRole";

export class MysticOSArchitectRoleBoundary {

    canPerform(
        role:MysticOSArchitectRole,
        authority:MysticOSArchitectAuthority
    ):boolean {

        if (
            role === "PROPOSER"
        ){

            return [
                "OBSERVE",
                "PROPOSE",
                "RECOMMEND"
            ].includes(
                authority
            );

        }

        if (
            role === "CHALLENGER"
        ){

            return [
                "OBSERVE",
                "CHALLENGE",
                "RECOMMEND"
            ].includes(
                authority
            );

        }

        return false;

    }

    cannotPerform(
        role:MysticOSArchitectRole,
        authority:MysticOSArchitectAuthority
    ):boolean {

        return !this.canPerform(
            role,
            authority
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectRoleBoundary.ts" `
    -Encoding utf8

Write-Host "[4/6] Create Dual Architect Pair"

@"
import type {
    MysticOSArchitectIdentity
} from "./MysticOSArchitectIdentity";

import type {
    MysticOSArchitectRole
} from "./MysticOSArchitectRole";

export interface MysticOSArchitectPair {

    pairId:string;

    proposer:MysticOSArchitectIdentity;

    challenger:MysticOSArchitectIdentity;

    independent:boolean;

    createdAt:number;

}

export class MysticOSDualArchitectFactory {

    create(
        pairId:string
    ):MysticOSArchitectPair {

        const now =
            Date.now();

        const proposer:
            MysticOSArchitectIdentity = {

            architectId:
                pairId + "-A",

            pairId,

            role:
                "PROPOSER",

            name:
                "MysticOS Architect Proposer",

            version:
                "1.0.0",

            mandate:
                "Construct hypotheses, strategies and operational proposals from observed reality.",

            independentReasoning:
                true,

            createdAt:
                now

        };

        const challenger:
            MysticOSArchitectIdentity = {

            architectId:
                pairId + "-B",

            pairId,

            role:
                "CHALLENGER",

            name:
                "MysticOS Architect Challenger",

            version:
                "1.0.0",

            mandate:
                "Independently challenge assumptions, evidence, strategies and proposed outcomes.",

            independentReasoning:
                true,

            createdAt:
                now

        };

        return {

            pairId,

            proposer,

            challenger,

            independent:
                proposer.independentReasoning &&
                challenger.independentReasoning,

            createdAt:
                now

        };

    }

}
"@ | Out-File `
    "$root/MysticOSDualArchitectFactory.ts" `
    -Encoding utf8

Write-Host "[5/6] Create Identity Registry"

@"
import type {
    MysticOSArchitectIdentity
} from "./MysticOSArchitectIdentity";

import type {
    MysticOSArchitectPair
} from "./MysticOSArchitectPair";

export class MysticOSArchitectIdentityRegistry {

    private readonly pairs =
        new Map<
            string,
            MysticOSArchitectPair
        >();

    register(
        pair:MysticOSArchitectPair
    ):MysticOSArchitectPair {

        if (
            pair.proposer.role !==
            "PROPOSER"
        ){

            throw new Error(
                "Architect pair proposer must have PROPOSER role."
            );

        }

        if (
            pair.challenger.role !==
            "CHALLENGER"
        ){

            throw new Error(
                "Architect pair challenger must have CHALLENGER role."
            );

        }

        if (
            pair.proposer.architectId ===
            pair.challenger.architectId
        ){

            throw new Error(
                "Architect pair members must have distinct identities."
            );

        }

        if (
            !pair.proposer.independentReasoning ||
            !pair.challenger.independentReasoning
        ){

            throw new Error(
                "Both architects must preserve independent reasoning."
            );

        }

        this.pairs.set(
            pair.pairId,
            pair
        );

        return pair;

    }

    get(
        pairId:string
    ){

        return this.pairs.get(
            pairId
        );

    }

    list(){

        return [
            ...this.pairs.values()
        ];

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectIdentityRegistry.ts" `
    -Encoding utf8

Write-Host "[6/6] Create Tests"

@"
import {
    MysticOSDualArchitectFactory
} from "../MysticOSDualArchitectFactory";

import {
    MysticOSArchitectRoleBoundary
} from "../MysticOSArchitectRoleBoundary";

import {
    MysticOSArchitectIdentityRegistry
} from "../MysticOSArchitectIdentityRegistry";

export function MysticOSDualArchitectIdentityTest(){

    const factory =
        new MysticOSDualArchitectFactory();

    const registry =
        new MysticOSArchitectIdentityRegistry();

    const boundary =
        new MysticOSArchitectRoleBoundary();

    const pair =
        factory.create(
            "architect-pair-001"
        );

    registry.register(
        pair
    );

    if (
        pair.proposer.role !==
        "PROPOSER"
    ){

        throw new Error(
            "Architect A must be PROPOSER."
        );

    }

    if (
        pair.challenger.role !==
        "CHALLENGER"
    ){

        throw new Error(
            "Architect B must be CHALLENGER."
        );

    }

    if (
        pair.proposer.architectId ===
        pair.challenger.architectId
    ){

        throw new Error(
            "Architect identities must be distinct."
        );

    }

    if (
        !pair.independent
    ){

        throw new Error(
            "Architect pair must preserve independent reasoning."
        );

    }

    if (
        !boundary.canPerform(
            "PROPOSER",
            "PROPOSE"
        )
    ){

        throw new Error(
            "Proposer must be allowed to propose."
        );

    }

    if (
        boundary.canPerform(
            "PROPOSER",
            "CHALLENGE"
        )
    ){

        throw new Error(
            "Proposer must not own challenger authority."
        );

    }

    if (
        !boundary.canPerform(
            "CHALLENGER",
            "CHALLENGE"
        )
    ){

        throw new Error(
            "Challenger must be allowed to challenge."
        );

    }

    if (
        boundary.canPerform(
            "CHALLENGER",
            "PROPOSE"
        )
    ){

        throw new Error(
            "Challenger must not own proposer authority."
        );

    }

    const registered =
        registry.get(
            "architect-pair-001"
        );

    if (
        !registered
    ){

        throw new Error(
            "Architect pair must be registered."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-022 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSDualArchitectIdentity.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-022 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-022 Complete."
Write-Host ""