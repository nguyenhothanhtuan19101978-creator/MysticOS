import type {
    MysticOSArchitectConstitutionalEvidence
} from "./MysticOSArchitectConstitutionalEvidence";

import type {
    MysticOSArchitectArbitrationRequest
} from "./MysticOSArchitectArbitrationRequest";

import type {
    MysticOSArchitectArbitrationResult
} from "./MysticOSArchitectArbitrationResult";

export class MysticOSArchitectConstitutionalArbitrationEngine {

    arbitrate(
        request:MysticOSArchitectArbitrationRequest,
        evidence:MysticOSArchitectConstitutionalEvidence[]
    ):MysticOSArchitectArbitrationResult {

        if (
            !request.sealed
        ){

            throw new Error(
                "Unsealed arbitration request cannot be processed."
            );

        }

        const relevant =
            evidence.filter(
                item =>
                    item.sealed &&
                    request.evidenceIds.includes(
                        item.evidenceId
                    )
            );

        const constitutional =
            relevant.filter(
                item =>
                    item.source ===
                    "CONSTITUTION"
            );

        const founder =
            relevant.filter(
                item =>
                    item.source ===
                    "FOUNDER_INTENT"
            );

        const reality =
            relevant.filter(
                item =>
                    item.source ===
                    "REALITY"
            );

        const architecture =
            relevant.filter(
                item =>
                    item.source ===
                    "ARCHITECTURE"
            );

        const founderIntentVerified =
            founder.length > 0 &&
            founder.every(
                item =>
                    item.confidence >= 80
            );

        const constitutionalConflict =
            constitutional.some(
                item =>
                    founderIntentVerified &&
                    item.priority >= 100 &&
                    founder.some(
                        founderItem =>
                            founderItem.priority >= 100
                    )
            ) &&
            (
                request.architectAPosition !==
                request.architectBPosition
            );

        if (
            constitutionalConflict
        ){

            return {

                arbitrationId:
                    request.arbitrationId,

                pairId:
                    request.pairId,

                proposalId:
                    request.proposalId,

                decision:
                    "ESCALATE",

                winningBasis:
                    "NONE",

                rationale:
                    "Constitutional and verified Founder Intent evidence require higher-level arbitration.",

                conditions:[],

                evidenceIds:
                    relevant.map(
                        item =>
                            item.evidenceId
                    ),

                founderIntentVerified,

                constitutionalConflict:true,

                confidence:
                    95,

                governanceRequired:
                    true,

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        if (
            founderIntentVerified
        ){

            const highestFounder =
                [
                    ...founder
                ].sort(
                    (
                        a,
                        b
                    ) =>
                        b.priority -
                        a.priority
                )[0];

            return {

                arbitrationId:
                    request.arbitrationId,

                pairId:
                    request.pairId,

                proposalId:
                    request.proposalId,

                decision:
                    "ALLOW",

                winningBasis:
                    "FOUNDER_INTENT",

                rationale:
                    "Verified Founder Intent provides the governing direction for the disputed decision.",

                conditions:[],

                evidenceIds:
                    [
                        highestFounder.evidenceId
                    ],

                founderIntentVerified:true,

                constitutionalConflict:false,

                confidence:
                    highestFounder.confidence,

                governanceRequired:
                    true,

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        if (
            reality.length > 0 &&
            reality.every(
                item =>
                    item.confidence >= 80
            )
        ){

            return {

                arbitrationId:
                    request.arbitrationId,

                pairId:
                    request.pairId,

                proposalId:
                    request.proposalId,

                decision:
                    "REJECT",

                winningBasis:
                    "REALITY",

                rationale:
                    "Verified Reality evidence indicates the disputed path should not proceed.",

                conditions:[],

                evidenceIds:
                    reality.map(
                        item =>
                            item.evidenceId
                    ),

                founderIntentVerified:false,

                constitutionalConflict:false,

                confidence:
                    Math.max(
                        ...reality.map(
                            item =>
                                item.confidence
                        )
                    ),

                governanceRequired:
                    true,

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        if (
            architecture.length > 0
        ){

            return {

                arbitrationId:
                    request.arbitrationId,

                pairId:
                    request.pairId,

                proposalId:
                    request.proposalId,

                decision:
                    "CONDITIONAL",

                winningBasis:
                    "ARCHITECTURE",

                rationale:
                    "Architectural evidence supports progression only with explicit governance conditions.",

                conditions:
                    [
                        "Require Reality verification.",
                        "Require rollback boundary.",
                        "Require post-execution feedback."
                    ],

                evidenceIds:
                    architecture.map(
                        item =>
                            item.evidenceId
                    ),

                founderIntentVerified:false,

                constitutionalConflict:false,

                confidence:
                    Math.max(
                        ...architecture.map(
                            item =>
                                item.confidence
                        )
                    ),

                governanceRequired:
                    true,

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        return {

            arbitrationId:
                request.arbitrationId,

            pairId:
                request.pairId,

            proposalId:
                request.proposalId,

            decision:
                "ESCALATE",

            winningBasis:
                "NONE",

            rationale:
                "Insufficient authoritative evidence exists to resolve the architect disagreement.",

            conditions:[],

            evidenceIds:
                relevant.map(
                    item =>
                        item.evidenceId
                ),

            founderIntentVerified:false,

            constitutionalConflict:false,

            confidence:
                0,

            governanceRequired:
                true,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
