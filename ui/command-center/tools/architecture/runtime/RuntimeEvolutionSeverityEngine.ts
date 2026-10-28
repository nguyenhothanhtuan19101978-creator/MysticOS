import {
    RuntimeEvolutionReport
} from "./RuntimeEvolutionAnalyzer";





export type EvolutionSeverity =

    | "INFO"
    | "WARNING"
    | "CRITICAL";







export interface RuntimeEvolutionAssessment {


    severity:EvolutionSeverity;


    riskScore:number;


    signals:string[];


    recommendation:string;


}









export class RuntimeEvolutionSeverityEngine {






    analyze(

        report:RuntimeEvolutionReport

    ):RuntimeEvolutionAssessment {



        let riskScore = 0;


        const signals:string[] = [];








        for(

            const domain of Object.keys(

                report.domainChanges

            )

        ){



            const change =

                report.domainChanges[domain];





            const delta =

                change.delta;









            if(

                delta < 0

            ){



                riskScore +=

                    Math.abs(delta);



                signals.push(

                    `${domain} decreased by ${Math.abs(delta)}`

                );


            }









            if(

                delta > 20

            ){



                riskScore += 5;



                signals.push(

                    `${domain} expanded rapidly`

                );


            }



        }









        if(

            report.unknownTrend > 0

        ){



            riskScore +=

                report.unknownTrend * 2;



            signals.push(

                "Unknown runtime components increased"

            );


        }









        let severity:

        EvolutionSeverity =

            "INFO";








        if(

            riskScore >= 20

        ){

            severity =

                "CRITICAL";

        }



        else if(

            riskScore >= 5

        ){

            severity =

                "WARNING";

        }









        let recommendation =

            "Runtime evolution is stable";







        if(

            severity === "WARNING"

        ){

            recommendation =

                "Review runtime domain changes";

        }







        if(

            severity === "CRITICAL"

        ){

            recommendation =

                "Immediate runtime architecture inspection required";

        }









        return {


            severity,


            riskScore,


            signals,


            recommendation


        };



    }





}