import type {
    MysticOSArchitectDeliberationArgument
} from "./MysticOSArchitectDeliberationArgument";

import type {
    MysticOSArchitectDeliberationRound
} from "./MysticOSArchitectDeliberationRound";

import type {
    MysticOSArchitectDeliberationOutcome
} from "./MysticOSArchitectDeliberationOutcome";

export class MysticOSArchitectDeliberationRegistry {

    private readonly rounds =
        new Map<
            string,
            MysticOSArchitectDeliberationRound
        >();

    private readonly arguments =
        new Map<
            string,
            MysticOSArchitectDeliberationArgument
        >();

    private readonly outcomes =
        new Map<
            string,
            MysticOSArchitectDeliberationOutcome
        >();

    registerRound(
        round:MysticOSArchitectDeliberationRound
    ){

        this.rounds.set(
            round.roundId,
            round
        );

        return round;

    }

    registerArgument(
        argument:MysticOSArchitectDeliberationArgument
    ){

        this.arguments.set(
            argument.argumentId,
            argument
        );

        return argument;

    }

    registerOutcome(
        outcome:MysticOSArchitectDeliberationOutcome
    ){

        this.outcomes.set(
            outcome.proposalId,
            outcome
        );

        return outcome;

    }

    getArguments(
        proposalId:string
    ){

        return [
            ...this.arguments.values()
        ].filter(
            argument =>
                argument.proposalId ===
                proposalId
        );

    }

    getRounds(
        proposalId:string
    ){

        return [
            ...this.rounds.values()
        ].filter(
            round =>
                round.proposalId ===
                proposalId
        );

    }

    getOutcome(
        proposalId:string
    ){

        return this.outcomes.get(
            proposalId
        );

    }

}
