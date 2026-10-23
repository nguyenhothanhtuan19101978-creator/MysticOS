import type {

    ConstitutionConfidenceSample,

    ConstitutionConfidenceDriftReport

} from "./ConstitutionConfidenceDriftContract";



export class ConstitutionConfidenceDriftAnalyzer {



    analyze(

        constitutionId:

            string,

        samples:

            ConstitutionConfidenceSample[]

    ):

        ConstitutionConfidenceDriftReport {



        const previous =

            samples.length > 1

                ? samples[samples.length - 2].confidence

                : 0;



        const current =

            samples.length > 0

                ? samples[samples.length - 1].confidence

                : 0;



        const delta =

            current - previous;





        let status:

            "STABLE"

            | "DECLINING"

            | "IMPROVING";





        if(delta < 0){

            status =

                "DECLINING";

        }

        else if(delta > 0){

            status =

                "IMPROVING";

        }

        else {

            status =

                "STABLE";

        }





        return {


            constitutionId,


            status,


            previousConfidence:

                previous,


            currentConfidence:

                current,


            delta,


            generatedAt:

                Date.now()

        };

    }

}