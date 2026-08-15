import type {
    MysticOSArchitectConsensus
} from "./MysticOSArchitectConsensus";

export class MysticOSArchitectConsensusBoundary {

    canAdvance(
        consensus:MysticOSArchitectConsensus
    ){

        if (
            !consensus.sealed
        ){

            return {

                allowed:false,

                reason:
                    "Unsealed consensus cannot advance."

            };

        }

        if (
            consensus.status ===
            "DEADLOCK"
        ){

            return {

                allowed:false,

                reason:
                    "Architect deadlock requires constitutional arbitration."

            };

        }

        if (
            consensus.status ===
            "DISSENT"
        ){

            return {

                allowed:false,

                reason:
                    "Unresolved dissent requires governance review."

            };

        }

        if (
            consensus.status ===
            "CONDITIONAL_CONSENSUS"
        ){

            return {

                allowed:false,

                reason:
                    "Conditional consensus requires explicit governance acceptance."

            };

        }

        return {

            allowed:true,

            reason:
                "Architects reached direct consensus."

        };

    }

    requiresArbitration(
        consensus:MysticOSArchitectConsensus
    ){

        return (
            consensus.status ===
            "DISSENT" ||
            consensus.status ===
            "DEADLOCK"
        );

    }

}
