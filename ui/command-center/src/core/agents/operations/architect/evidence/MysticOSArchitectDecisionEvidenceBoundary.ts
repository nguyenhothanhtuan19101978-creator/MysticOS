import type {
    MysticOSArchitectDecisionEvidence
} from "./MysticOSArchitectDecisionEvidence";

export class MysticOSArchitectDecisionEvidenceBoundary {

    validate(
        evidence:MysticOSArchitectDecisionEvidence
    ){

        if (
            !evidence.sealed
        ){

            return {

                allowed:false,

                reason:
                    "Evidence package is not sealed."

            };

        }

        if (
            evidence.evidenceIds.length ===
            0
        ){

            return {

                allowed:false,

                reason:
                    "Decision evidence requires provenance."

            };

        }

        if (
            !evidence.dissentPreserved
        ){

            return {

                allowed:false,

                reason:
                    "Architect dissent must remain preserved."

            };

        }

        if (
            !evidence.governanceRequired
        ){

            return {

                allowed:false,

                reason:
                    "Architect decisions must pass governance."

            };

        }

        return {

            allowed:true,

            reason:
                "Decision evidence is valid for governance review."

        };

    }

}
