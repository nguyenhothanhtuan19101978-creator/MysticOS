import type {
    CouncilVerificationSnapshot
} from "./CouncilVerificationSnapshot";



export class BuildVerificationCollector {


    collect(
        status:
            "PASS"
            |
            "FAIL"
    ):

        Partial<CouncilVerificationSnapshot> {


        return {

            buildStatus:
                status,

            source:
                "BUILD_VERIFICATION",

            timestamp:
                Date.now()

        };

    }


}
