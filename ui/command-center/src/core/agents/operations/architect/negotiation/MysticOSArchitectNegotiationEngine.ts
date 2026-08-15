import type {
    MysticOSArchitectNegotiationPositionRecord
} from "./MysticOSArchitectNegotiationPosition";

import type {
    MysticOSArchitectNegotiationProposal
} from "./MysticOSArchitectNegotiationProposal";

import type {
    MysticOSArchitectConsensus
} from "./MysticOSArchitectConsensus";

export class MysticOSArchitectNegotiationEngine {

    createProposal(
        source:MysticOSArchitectNegotiationPositionRecord,
        target:MysticOSArchitectNegotiationPositionRecord
    ):MysticOSArchitectNegotiationProposal {

        if (
            !source.sealed ||
            !target.sealed
        ){

            throw new Error(
                "Only sealed negotiation positions may negotiate."
            );

        }

        if (
            source.pairId !==
            target.pairId
        ){

            throw new Error(
                "Negotiation requires the same architect pair."
            );

        }

        if (
            source.architectId ===
            target.architectId
        ){

            throw new Error(
                "Negotiation requires two distinct architects."
            );

        }

        return {

            negotiationId:
                source.architectId +
                "-to-" +
                target.architectId +
                "-" +
                Date.now(),

            pairId:
                source.pairId,

            proposalId:
                source.proposalId,

            initiatingArchitectId:
                source.architectId,

            respondingArchitectId:
                target.architectId,

            offeredConditions:
                [
                    ...source.conditions
                ],

            requestedConcessions:
                [
                    ...source.concessions
                ],

            unresolvedIssues:
                [
                    ...source.nonNegotiables,
                    ...target.nonNegotiables
                ],

            createdAt:
                Date.now(),

            sealed:true

        };

    }

    formConsensus(
        a:MysticOSArchitectNegotiationPositionRecord,
        b:MysticOSArchitectNegotiationPositionRecord
    ):MysticOSArchitectConsensus {

        if (
            !a.sealed ||
            !b.sealed
        ){

            throw new Error(
                "Unsealed positions cannot form consensus."
            );

        }

        if (
            a.pairId !==
            b.pairId
        ){

            throw new Error(
                "Consensus requires the same architect pair."
            );

        }

        const unresolved =
            [
                ...a.nonNegotiables,
                ...b.nonNegotiables
            ];

        const conditions =
            [
                ...a.conditions,
                ...b.conditions
            ];

        const evidence =
            [
                ...a.evidenceIds,
                ...b.evidenceIds
            ];

        const confidence =
            (
                a.confidence +
                b.confidence
            ) / 2;

        let status:
            "CONSENSUS"
            | "CONDITIONAL_CONSENSUS"
            | "DISSENT"
            | "DEADLOCK";

        if (
            a.position ===
            "ACCEPT" &&
            b.position ===
            "ACCEPT" &&
            unresolved.length === 0
        ){

            status =
                "CONSENSUS";

        }
        else if (
            unresolved.length === 0 &&
            (
                a.position ===
                "CONDITIONAL" ||
                b.position ===
                "CONDITIONAL"
            )
        ){

            status =
                "CONDITIONAL_CONSENSUS";

        }
        else if (
            a.position ===
            "REJECT" &&
            b.position ===
            "REJECT"
        ){

            status =
                "CONSENSUS";

        }
        else if (
            unresolved.length > 0 &&
            (
                a.position ===
                "REJECT" ||
                b.position ===
                "REJECT"
            )
        ){

            status =
                "DEADLOCK";

        }
        else {

            status =
                "DISSENT";

        }

        return {

            consensusId:
                a.proposalId +
                "-consensus-" +
                Date.now(),

            pairId:
                a.pairId,

            proposalId:
                a.proposalId,

            status,

            agreedConditions:
                conditions,

            unresolvedIssues:
                unresolved,

            supportingArchitectIds:
                [
                    a.architectId,
                    b.architectId
                ],

            evidenceIds:
                evidence,

            confidence,

            governanceRequired:
                status !==
                "CONSENSUS",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
