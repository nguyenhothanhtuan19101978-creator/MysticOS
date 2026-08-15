import type {
    MysticOSArchitectDissent
} from "./MysticOSArchitectDissent";

export class MysticOSArchitectDissentBoundary {

    validate(
        dissent:MysticOSArchitectDissent
    ){

        if (
            !dissent.sealed
        ){

            return {

                allowed:false,

                reason:
                    "Unsealed dissent cannot enter governance."

            };

        }

        if (
            dissent.severity ===
            "CRITICAL"
        ){

            return {

                allowed:true,

                reason:
                    "Critical dissent must be escalated to constitutional arbitration."

            };

        }

        return {

            allowed:true,

            reason:
                "Dissent is valid non-authoritative evidence."

        };

    }

    canAutoResolve(
        dissent:MysticOSArchitectDissent
    ){

        return (
            dissent.severity ===
            "LOW" ||
            dissent.severity ===
            "MEDIUM"
        );

    }

}
