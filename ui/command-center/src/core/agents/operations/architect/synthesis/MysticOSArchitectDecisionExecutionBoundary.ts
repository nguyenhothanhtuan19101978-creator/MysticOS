import type {
    MysticOSArchitectDecision
} from "./MysticOSArchitectDecision";

export class MysticOSArchitectDecisionExecutionBoundary {

    authorize(
        decision:MysticOSArchitectDecision,
        governanceApproved:boolean
    ){

        if (
            !decision.sealed
        ){

            return {

                allowed:false,

                reason:
                    "Unsealed architect decision cannot execute."

            };

        }

        if (
            decision.action ===
            "REJECT"
        ){

            return {

                allowed:false,

                reason:
                    "Architect decision explicitly rejects execution."

            };

        }

        if (
            decision.action ===
            "ESCALATE"
        ){

            return {

                allowed:false,

                reason:
                    "Decision requires governance escalation."

            };

        }

        if (
            decision.action ===
            "PROCEED_WITH_CONDITIONS"
        ){

            if (
                !governanceApproved
            ){

                return {

                    allowed:false,

                    reason:
                        "Conditional decision requires governance approval."

                };

            }

        }

        if (
            !governanceApproved
        ){

            return {

                allowed:false,

                reason:
                    "Architects do not possess autonomous execution authority."

            };

        }

        return {

            allowed:true,

            reason:
                "Governance approved the synthesized architect decision."

        };

    }

}
