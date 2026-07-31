import type {
    CouncilVerificationSnapshot
} from "../verification/CouncilVerificationSnapshot";



export interface VerificationPatternResult {


    total:

        number;



    passed:

        number;



    failed:

        number;



    stability:

        "STABLE"
        |
        "UNSTABLE";



}



export class VerificationPatternAnalyzer {



    analyze(

        snapshots:
            CouncilVerificationSnapshot[]

    ):

        VerificationPatternResult {


        const total =
            snapshots.length;


        const passed =
            snapshots.filter(

                snapshot =>

                    snapshot.buildStatus === "PASS"
                    &&
                    snapshot.architectureStatus === "PASS"

            ).length;



        const failed =
            total - passed;



        return {


            total,


            passed,


            failed,


            stability:

                failed === 0

                    ? "STABLE"

                    : "UNSTABLE"


        };

    }


}
