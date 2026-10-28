import {
    RuntimeEvolutionAssessment
} from "./RuntimeEvolutionSeverityEngine";





export type GuardianAction =

    | "NONE"
    | "AUDIT"
    | "WARNING"
    | "PROTECTION";








export interface RuntimeGuardianDecision {


    action:GuardianAction;


    message:string;


    severity:string;


}









export class RuntimeGuardianEngine {






    evaluate(

        assessment:RuntimeEvolutionAssessment

    ):RuntimeGuardianDecision {





        switch(

            assessment.severity

        ){



            case "CRITICAL":


                return {


                    action:
                        "PROTECTION",


                    message:
                        "Critical runtime evolution detected. Protection required.",


                    severity:
                        assessment.severity


                };








            case "WARNING":


                return {


                    action:
                        "WARNING",


                    message:
                        "Runtime evolution requires review.",


                    severity:
                        assessment.severity


                };








            default:


                return {


                    action:
                        assessment.riskScore > 0
                        ?
                        "AUDIT"
                        :
                        "NONE",


                    message:
                        "Runtime evolution is stable.",


                    severity:
                        assessment.severity


                };


        }



    }





}