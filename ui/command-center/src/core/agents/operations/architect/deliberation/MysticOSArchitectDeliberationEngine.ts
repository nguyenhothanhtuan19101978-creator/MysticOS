import type {
    MysticOSArchitectDeliberationArgument
} from "./MysticOSArchitectDeliberationArgument";

import type {
    MysticOSArchitectDeliberationRound
} from "./MysticOSArchitectDeliberationRound";

export class MysticOSArchitectDeliberationEngine {

    createRound(
        proposalId:string,
        round:number,
        participants:string[]
    ):MysticOSArchitectDeliberationRound {

        if (
            participants.length !==
            2
        ){

            throw new Error(
                "Dual-agent deliberation requires exactly two architects."
            );

        }

        if (
            participants[0] ===
            participants[1]
        ){

            throw new Error(
                "Deliberation participants must be distinct."
            );

        }

        return {

            roundId:
                proposalId +
                "-round-" +
                round,

            proposalId,

            round,

            participants,

            arguments:[],

            status:
                "OPEN",

            createdAt:
                Date.now(),

            closedAt:
                null,

            sealed:false

        };

    }

    addArgument(
        round:MysticOSArchitectDeliberationRound,
        argument:MysticOSArchitectDeliberationArgument
    ){

        if (
            round.status !==
            "OPEN"
        ){

            throw new Error(
                "Closed deliberation round cannot accept arguments."
            );

        }

        if (
            !round.participants.includes(
                argument.architectId
            )
        ){

            throw new Error(
                "Only registered participants may contribute arguments."
            );

        }

        if (
            argument.proposalId !==
            round.proposalId
        ){

            throw new Error(
                "Argument belongs to a different proposal."
            );

        }

        return {

            ...round,

            arguments:[
                ...round.arguments,
                argument.argumentId
            ]

        };

    }

    closeRound(
        round:MysticOSArchitectDeliberationRound,
        argumentsForRound:MysticOSArchitectDeliberationArgument[]
    ){

        const participantIds =
            new Set(
                argumentsForRound.map(
                    argument =>
                        argument.architectId
                )
            );

        for (
            const participant
            of round.participants
        ){

            if (
                !participantIds.has(
                    participant
                )
            ){

                throw new Error(
                    "Every deliberation participant must submit an argument."
                );

            }

        }

        return {

            ...round,

            status:
                "CLOSED",

            closedAt:
                Date.now(),

            sealed:true

        };

    }

}
