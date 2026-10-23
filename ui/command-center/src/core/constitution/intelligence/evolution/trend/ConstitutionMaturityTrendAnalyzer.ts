import type {

    MaturitySnapshot,

    ConstitutionMaturityTrendReport

} from "./ConstitutionMaturityTrendContract";



export class ConstitutionMaturityTrendAnalyzer {



    analyze(

        constitutionId:

            string,

        snapshots:

            MaturitySnapshot[]

    ):

        ConstitutionMaturityTrendReport {



        const previous =

            snapshots.length > 1

                ? snapshots[snapshots.length - 2].maturityIndex

                : 0;



        const current =

            snapshots.length > 0

                ? snapshots[snapshots.length - 1].maturityIndex

                : 0;



        const delta =

            current - previous;





        let status:

            "GROWING"

            | "STABLE"

            | "DECLINING";





        if(delta > 0){

            status =

                "GROWING";

        }

        else if(delta < 0){

            status =

                "DECLINING";

        }

        else {

            status =

                "STABLE";

        }





        return {


            constitutionId,


            status,


            previousIndex:

                previous,


            currentIndex:

                current,


            delta,


            generatedAt:

                Date.now()

        };

    }

}