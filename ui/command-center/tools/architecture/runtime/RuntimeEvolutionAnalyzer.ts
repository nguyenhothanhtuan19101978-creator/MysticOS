import {
    RuntimeEvidenceSnapshot
} from "./RuntimeDiscoveryEvidence";





export interface RuntimeEvolutionReport {


    snapshots:number;


    latestHealth:string;


    domainChanges:
        Record<string,{
            before:number;
            after:number;
            delta:number;
        }>;


    unknownTrend:number;


}








export class RuntimeEvolutionAnalyzer {






    analyze(

        history:RuntimeEvidenceSnapshot[]

    ):RuntimeEvolutionReport {



        if(
            history.length === 0
        ){

            return {


                snapshots:0,


                latestHealth:"UNKNOWN",


                domainChanges:{},


                unknownTrend:0


            };

        }








        const sorted =

            [...history]

            .sort(

                (a,b) =>

                    a.timestamp.localeCompare(
                        b.timestamp
                    )

            );









        const previous =

            sorted.length > 1

            ? sorted[
                sorted.length - 2
            ]

            : sorted[0];








        const latest =

            sorted[
                sorted.length - 1
            ];









        const domains =

            Array.from(

                new Set(


                    [

                        ...

                        Object.keys(

                            previous.report.distribution

                        ),



                        ...

                        Object.keys(

                            latest.report.distribution

                        )


                    ]


                )


            )

            .filter(


                domain =>


                    domain !== "undefined"
                    &&
                    domain !== "unknown"
                    &&
                    domain.trim() !== ""


            );









        const domainChanges:

        Record<string,{
            before:number;
            after:number;
            delta:number;
        }> = {};









        for(

            const domain of domains

        ){



            const before =

                previous.report
                    .distribution[domain]

                ??

                0;





            const after =

                latest.report
                    .distribution[domain]

                ??

                0;








            domainChanges[domain] = {


                before,


                after,


                delta:

                    after - before


            };



        }









        return {



            snapshots:

                history.length,




            latestHealth:

                latest.report.health,





            domainChanges,





            unknownTrend:


                latest.report.unknownFiles

                -

                previous.report.unknownFiles



        };



    }





}