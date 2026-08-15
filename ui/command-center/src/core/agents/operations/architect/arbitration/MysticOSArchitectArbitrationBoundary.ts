import type {
    MysticOSArchitectArbitrationResult
} from "./MysticOSArchitectArbitrationResult";

export class MysticOSArchitectArbitrationBoundary {

    canExecute(
        result:MysticOSArchitectArbitrationResult
    ){

        if (
            !result.sealed
        ){

            return {

                allowed:false,

                reason:
                    "Unsealed arbitration cannot authorize execution."

            };

        }

        if (
            result.decision ===
            "ESCALATE"
        ){

            return {

                allowed:false,

                reason:
                    "Arbitration must escalate because authoritative evidence is insufficient or conflicting."

            };

        }

        if (
            result.decision ===
            "REJECT"
        ){

            return {

                allowed:false,

                reason:
                    "Authoritative Reality evidence rejects the disputed path."

            };

        }

        if (
            result.decision ===
            "CONDITIONAL"
        ){

            return {

                allowed:false,

                reason:
                    "Conditional arbitration requires governance acceptance and explicit conditions."

            };

        }

        return {

            allowed:true,

            reason:
                "Authoritative arbitration basis permits progression to governance execution gate."

        };

    }

    requiresFounderVerification(
        result:MysticOSArchitectArbitrationResult
    ){

        return (
            result.decision ===
            "ESCALATE" &&
            !result.founderIntentVerified
        );

    }

}
