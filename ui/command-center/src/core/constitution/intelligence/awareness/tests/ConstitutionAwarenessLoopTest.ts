import {

    ConstitutionAwarenessLoopAnalyzer

} from "../ConstitutionAwarenessLoopAnalyzer";



export class ConstitutionAwarenessLoopTest {



    run(){


        const analyzer =

            new ConstitutionAwarenessLoopAnalyzer();





        const result =

            analyzer.analyze(

                {

                    snapshotId:

                        "OLD",


                    constitutionId:

                        "CONSTITUTION-V1",


                    health:

                        "HEALTHY",


                    confidence:

                        0.9,


                    evidenceCount:

                        5,


                    state:

                        "STABLE",


                    timestamp:

                        Date.now()

                },


                {

                    snapshotId:

                        "NEW",


                    constitutionId:

                        "CONSTITUTION-V1",


                    health:

                        "WARNING",


                    confidence:

                        0.7,


                    evidenceCount:

                        6,


                    state:

                        "DEGRADING",


                    timestamp:

                        Date.now()

                }

            );





        return {


            success:

                result.transition ===

                "DEGRADING",


            transition:

                result.transition

        };

    }

}