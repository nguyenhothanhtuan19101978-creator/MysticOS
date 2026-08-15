import type {
    MysticOSArchitectGovernanceHandoff
} from "./MysticOSArchitectGovernanceHandoff";

export class MysticOSArchitectGovernanceHandoffBoundary {

    validate(
        handoff:MysticOSArchitectGovernanceHandoff
    ){

        if (
            !handoff.sealed
        ){

            return {

                allowed:false,

                reason:
                    "Governance handoff is not sealed."

            };

        }

        if (
            handoff.architectAuthority !==
            "ADVISORY_ONLY"
        ){

            return {

                allowed:false,

                reason:
                    "Architect authority must remain advisory."

            };

        }

        if (
            handoff.executionAuthorized
        ){

            return {

                allowed:false,

                reason:
                    "Architects cannot authorize execution."

            };

        }

        return {

            allowed:true,

            reason:
                "Handoff is valid and governance remains authoritative."

        };

    }

}
