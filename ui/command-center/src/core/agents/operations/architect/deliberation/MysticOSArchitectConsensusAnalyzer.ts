import type {
    MysticOSArchitectDeliberationArgument
} from "./MysticOSArchitectDeliberationArgument";

import type {
    MysticOSArchitectDeliberationOutcome
} from "./MysticOSArchitectDeliberationOutcome";

export class MysticOSArchitectConsensusAnalyzer {

    analyze(
        proposalId:string,
        rounds:number,
        argumentsForProposal:MysticOSArchitectDeliberationArgument[]
    ):MysticOSArchitectDeliberationOutcome {

        const proposalArguments =
            argumentsForProposal.filter(
                argument =>
                    argument.proposalId ===
                    proposalId
            );

        const supporting =
            proposalArguments.filter(
                argument =>
                    argument.position ===
                    "SUPPORT"
            );

        const challenging =
            proposalArguments.filter(
                argument =>
                    argument.position ===
                    "CHALLENGE"
            );

        const supportingArchitects =
            [
                ...new Set(
                    supporting.map(
                        argument =>
                            argument.architectId
                    )
                )
            ];

        const challengingArchitects =
            [
                ...new Set(
                    challenging.map(
                        argument =>
                            argument.architectId
                    )
                )
            ];

        const latestByArchitect =
            new Map<
                string,
                MysticOSArchitectDeliberationArgument
            >();

        for (
            const argument
            of proposalArguments
        ){

            const existing =
                latestByArchitect.get(
                    argument.architectId
                );

            if (
                !existing ||
                argument.round >
                existing.round
            ){

                latestByArchitect.set(
                    argument.architectId,
                    argument
                );

            }

        }

        const latest =
            [
                ...latestByArchitect.values()
            ];

        const latestSupport =
            latest.filter(
                argument =>
                    argument.position ===
                    "SUPPORT"
            );

        const latestChallenge =
            latest.filter(
                argument =>
                    argument.position ===
                    "CHALLENGE"
            );

        let outcome:
            "CONSENSUS" |
            "QUALIFIED_CONSENSUS" |
            "DISSENT" |
            "INCONCLUSIVE";

        if (
            latestSupport.length ===
            2
        ){

            outcome =
                "CONSENSUS";

        }
        else if (
            latestSupport.length ===
            1 &&
            latestChallenge.length ===
            1
        ){

            outcome =
                "DISSENT";

        }
        else if (
            latestChallenge.length ===
            2
        ){

            outcome =
                "DISSENT";

        }
        else {

            outcome =
                "INCONCLUSIVE";

        }

        const confidenceValues =
            latest.map(
                argument =>
                    argument.confidence
            );

        const consensusConfidence =
            confidenceValues.length
                ? Math.round(
                    confidenceValues.reduce(
                        (
                            total,
                            value
                        ) =>
                            total + value,
                        0
                    ) /
                    confidenceValues.length
                )
                : 0;

        const unresolvedObjections =
            latestChallenge.map(
                argument =>
                    argument.reasoning
            );

        return {

            proposalId,

            outcome,

            rounds,

            supportingArchitects,

            challengingArchitects,

            unresolvedObjections,

            consensusConfidence,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
