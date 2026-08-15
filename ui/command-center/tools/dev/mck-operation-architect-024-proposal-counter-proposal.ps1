# tools/dev/mck-operation-architect-024-proposal-counter-proposal.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-024 ==="
Write-Host "Architect Proposal & Counter-Proposal Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/proposal"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/6] Create Proposal Contract"

@"
export type MysticOSArchitectProposalType =
    | "PROPOSAL"
    | "COUNTER_PROPOSAL";

export interface MysticOSArchitectProposal {

    proposalId:string;

    pairId:string;

    architectId:string;

    type:MysticOSArchitectProposalType;

    title:string;

    objective:string;

    hypothesis:string;

    assumptions:string[];

    actions:string[];

    expectedOutcomes:string[];

    risks:string[];

    evidenceIds:string[];

    confidence:number;

    basedOnProposalId?:string;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectProposal.ts" `
    -Encoding utf8

Write-Host "[2/6] Create Proposal Builder"

@"
import type {
    MysticOSArchitectProposal
} from "./MysticOSArchitectProposal";

export class MysticOSArchitectProposalBuilder {

    createProposal(
        pairId:string,
        architectId:string,
        title:string,
        objective:string,
        hypothesis:string,
        assumptions:string[],
        actions:string[],
        expectedOutcomes:string[],
        risks:string[],
        evidenceIds:string[],
        confidence:number
    ):MysticOSArchitectProposal {

        return {

            proposalId:
                architectId +
                "-proposal-" +
                Date.now(),

            pairId,

            architectId,

            type:
                "PROPOSAL",

            title,

            objective,

            hypothesis,

            assumptions:[
                ...assumptions
            ],

            actions:[
                ...actions
            ],

            expectedOutcomes:[
                ...expectedOutcomes
            ],

            risks:[
                ...risks
            ],

            evidenceIds:[
                ...evidenceIds
            ],

            confidence:
                Math.max(
                    0,
                    Math.min(
                        100,
                        confidence
                    )
                ),

            createdAt:
                Date.now(),

            sealed:
                true

        };

    }

    createCounterProposal(
        original:
            MysticOSArchitectProposal,

        architectId:string,
        title:string,
        objective:string,
        hypothesis:string,
        assumptions:string[],
        actions:string[],
        expectedOutcomes:string[],
        risks:string[],
        evidenceIds:string[],
        confidence:number
    ):MysticOSArchitectProposal {

        if (
            original.type !==
            "PROPOSAL"
        ){

            throw new Error(
                "Counter-proposal must reference an original proposal."
            );

        }

        if (
            original.architectId ===
            architectId
        ){

            throw new Error(
                "A counter-proposal must come from an independent architect."
            );

        }

        return {

            proposalId:
                architectId +
                "-counter-" +
                Date.now(),

            pairId:
                original.pairId,

            architectId,

            type:
                "COUNTER_PROPOSAL",

            title,

            objective,

            hypothesis,

            assumptions:[
                ...assumptions
            ],

            actions:[
                ...actions
            ],

            expectedOutcomes:[
                ...expectedOutcomes
            ],

            risks:[
                ...risks
            ],

            evidenceIds:[
                ...evidenceIds
            ],

            confidence:
                Math.max(
                    0,
                    Math.min(
                        100,
                        confidence
                    )
                ),

            basedOnProposalId:
                original.proposalId,

            createdAt:
                Date.now(),

            sealed:
                true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectProposalBuilder.ts" `
    -Encoding utf8

Write-Host "[3/6] Create Proposal Registry"

@"
import type {
    MysticOSArchitectProposal
} from "./MysticOSArchitectProposal";

export class MysticOSArchitectProposalRegistry {

    private readonly proposals =
        new Map<
            string,
            MysticOSArchitectProposal
        >();

    register(
        proposal:MysticOSArchitectProposal
    ){

        if (
            !proposal.sealed
        ){

            throw new Error(
                "Only sealed proposals may enter the registry."
            );

        }

        this.proposals.set(
            proposal.proposalId,
            proposal
        );

        return proposal;

    }

    get(
        proposalId:string
    ){

        return this.proposals.get(
            proposalId
        );

    }

    getPairProposals(
        pairId:string
    ){

        return [
            ...this.proposals.values()
        ].filter(
            proposal =>
                proposal.pairId ===
                pairId
        );

    }

    getCounterProposal(
        originalProposalId:string
    ){

        return [
            ...this.proposals.values()
        ].find(
            proposal =>
                proposal.basedOnProposalId ===
                originalProposalId
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectProposalRegistry.ts" `
    -Encoding utf8

Write-Host "[4/6] Create Counter-Proposal Validator"

@"
import type {
    MysticOSArchitectProposal
} from "./MysticOSArchitectProposal";

export interface MysticOSArchitectProposalValidation {

    valid:boolean;

    independent:boolean;

    evidencePresent:boolean;

    risksDeclared:boolean;

    reason:string;

}

export class MysticOSArchitectProposalValidator {

    validate(
        proposal:MysticOSArchitectProposal,
        original?:MysticOSArchitectProposal
    ):MysticOSArchitectProposalValidation {

        if (
            proposal.type ===
            "PROPOSAL"
        ){

            return {

                valid:
                    proposal.sealed &&
                    proposal.evidenceIds.length > 0 &&
                    proposal.risks.length > 0,

                independent:true,

                evidencePresent:
                    proposal.evidenceIds.length > 0,

                risksDeclared:
                    proposal.risks.length > 0,

                reason:
                    "Primary proposal validated."

            };

        }

        if (
            !original
        ){

            return {

                valid:false,

                independent:false,

                evidencePresent:
                    proposal.evidenceIds.length > 0,

                risksDeclared:
                    proposal.risks.length > 0,

                reason:
                    "Counter-proposal requires an original proposal."

            };

        }

        const independent =
            proposal.architectId !==
            original.architectId;

        const evidencePresent =
            proposal.evidenceIds.length > 0;

        const risksDeclared =
            proposal.risks.length > 0;

        const valid =
            proposal.sealed &&
            independent &&
            evidencePresent &&
            risksDeclared &&
            proposal.basedOnProposalId ===
                original.proposalId;

        return {

            valid,

            independent,

            evidencePresent,

            risksDeclared,

            reason:
                valid
                    ? "Counter-proposal independently challenges the original proposal."
                    : "Counter-proposal failed independence or evidence validation."

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectProposalValidator.ts" `
    -Encoding utf8

Write-Host "[5/6] Create Exchange Gateway"

@"
import type {
    MysticOSArchitectProposal
} from "./MysticOSArchitectProposal";

import {
    MysticOSArchitectProposalValidator
} from "./MysticOSArchitectProposalValidator";

export class MysticOSArchitectProposalExchangeGateway {

    private readonly validator:
        MysticOSArchitectProposalValidator;

    constructor(){

        this.validator =
            new MysticOSArchitectProposalValidator();

    }

    exchange(
        proposal:MysticOSArchitectProposal,
        counterProposal:MysticOSArchitectProposal
    ){

        if (
            proposal.type !==
            "PROPOSAL"
        ){

            throw new Error(
                "Exchange requires a primary proposal."
            );

        }

        if (
            counterProposal.type !==
            "COUNTER_PROPOSAL"
        ){

            throw new Error(
                "Exchange requires a counter-proposal."
            );

        }

        const validation =
            this.validator.validate(
                counterProposal,
                proposal
            );

        if (
            !validation.valid
        ){

            throw new Error(
                validation.reason
            );

        }

        return {

            pairId:
                proposal.pairId,

            proposal,

            counterProposal,

            independent:
                validation.independent,

            evidenceReady:
                validation.evidencePresent,

            readyForDeliberation:
                true,

            exchangedAt:
                Date.now()

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectProposalExchangeGateway.ts" `
    -Encoding utf8

Write-Host "[6/6] Create Tests"

@"
import {
    MysticOSArchitectProposalBuilder
} from "../MysticOSArchitectProposalBuilder";

import {
    MysticOSArchitectProposalRegistry
} from "../MysticOSArchitectProposalRegistry";

import {
    MysticOSArchitectProposalExchangeGateway
} from "../MysticOSArchitectProposalExchangeGateway";

export function MysticOSArchitectProposalCounterProposalTest(){

    const builder =
        new MysticOSArchitectProposalBuilder();

    const registry =
        new MysticOSArchitectProposalRegistry();

    const gateway =
        new MysticOSArchitectProposalExchangeGateway();

    const proposal =
        builder.createProposal(

            "pair-001",

            "architect-001-A",

            "Redistribute route capacity",

            "Reduce operational imbalance.",

            "Capacity redistribution will improve utilization.",

            [
                "Demand increase is persistent."
            ],

            [
                "Compare route demand.",
                "Reassign available capacity."
            ],

            [
                "Higher utilization.",
                "Lower operational imbalance."
            ],

            [
                "Incorrect demand interpretation."
            ],

            [
                "evidence-001"
            ],

            82

        );

    registry.register(
        proposal
    );

    const counter =
        builder.createCounterProposal(

            proposal,

            "architect-001-B",

            "Delay redistribution pending evidence",

            "Avoid premature structural changes.",

            "Current demand increase may be temporary.",

            [
                "Observation window is limited."
            ],

            [
                "Collect additional observations.",
                "Compare historical baseline."
            ],

            [
                "Lower risk of premature change."
            ],

            [
                "Delayed optimization opportunity."
            ],

            [
                "evidence-001",
                "evidence-003"
            ],

            77

        );

    registry.register(
        counter
    );

    if (
        counter.basedOnProposalId !==
        proposal.proposalId
    ){

        throw new Error(
            "Counter-proposal must reference original proposal."
        );

    }

    if (
        counter.architectId ===
        proposal.architectId
    ){

        throw new Error(
            "Counter-proposal must originate from another architect."
        );

    }

    const exchange =
        gateway.exchange(
            proposal,
            counter
        );

    if (
        !exchange.independent
    ){

        throw new Error(
            "Proposal exchange must preserve independent perspectives."
        );

    }

    if (
        !exchange.readyForDeliberation
    ){

        throw new Error(
            "Valid proposal pair must be ready for deliberation."
        );

    }

    const pair =
        registry.getPairProposals(
            "pair-001"
        );

    if (
        pair.length !==
        2
    ){

        throw new Error(
            "Registry must contain both proposal perspectives."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-024 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectProposalCounterProposal.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-024 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-024 Complete."
Write-Host ""