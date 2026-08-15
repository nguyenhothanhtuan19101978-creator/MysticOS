import type {
    MysticOSArchitectDissentResolution
} from "./MysticOSArchitectDissentResolution";

export class MysticOSArchitectResolutionBoundary {

    validate(
        resolution:MysticOSArchitectDissentResolution
    ){

        if (
            !resolution.sealed
        ){

            return {

                allowed:false,

                reason:
                    "Resolution is not sealed."

            };

        }

        if (
            resolution.status ===
            "ARBITRATION_REQUIRED"
        ){

            return {

                allowed:true,

                reason:
                    "Resolution may enter constitutional arbitration."

            };

        }

        if (
            resolution.status ===
            "UNCERTAIN"
        ){

            return {

                allowed:false,

                reason:
                    "Insufficient evidence for consensus."

            };

        }

        if (
            resolution.evidenceIds.length ===
            0
        ){

            return {

                allowed:false,

                reason:
                    "Consensus requires evidence provenance."

            };

        }

        return {

            allowed:true,

            reason:
                "Resolution has sufficient provenance for governance review."

        };

    }

}
