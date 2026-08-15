import type {
    MysticOSArchitectGovernanceHandoff
} from "./MysticOSArchitectGovernanceHandoff";

export class MysticOSArchitectGovernanceHandoffBoundary {

    canSubmit(
        handoff:MysticOSArchitectGovernanceHandoff
    ){

        if (
            !handoff.sealed
        ){

            return {

                allowed:false,

                reason:
                    "Unsealed handoff cannot enter governance."

            };

        }

        if (
            !handoff.governanceRequired
        ){

            return {

                allowed:false,

                reason:
                    "Architect handoff must always require governance."

            };

        }

        if (
            handoff.governanceAuthority !==
            "CONSTITUTIONAL_GOVERNANCE"
        ){

            return {

                allowed:false,

                reason:
                    "Invalid governance authority."

            };

        }

        return {

            allowed:true,

            reason:
                "Execution proposal is correctly handed to Constitutional Governance."

        };

    }

    canExecuteDirectly(
        handoff:MysticOSArchitectGovernanceHandoff
    ){

        void handoff;

        return {

            allowed:false,

            reason:
                "Architect Governance Handoff never grants direct execution authority."

        };

    }

}
