import type {

    ConstitutionAwarenessSnapshot,

    ConstitutionAwarenessTrend

} from "./ConstitutionAwarenessLoopContract";



export class ConstitutionAwarenessLoopAnalyzer {



    analyze(

        previous:

            ConstitutionAwarenessSnapshot,

        current:

            ConstitutionAwarenessSnapshot

    ):

        ConstitutionAwarenessTrend {



        let transition:

            "STABLE"

            | "DEGRADING"

            | "IMPROVING";





        if(

            current.confidence <

            previous.confidence

        ){

            transition =

                "DEGRADING";

        }

        else if(

            current.confidence >

            previous.confidence

        ){

            transition =

                "IMPROVING";

        }

        else {

            transition =

                "STABLE";

        }





        return {


            constitutionId:

                current.constitutionId,


            previousHealth:

                previous.health,


            currentHealth:

                current.health,


            transition,


            generatedAt:

                Date.now()

        };

    }

}