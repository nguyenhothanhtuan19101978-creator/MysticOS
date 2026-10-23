
/**
 * MysticOS Runtime Healing Intelligence Service v1.0
 *
 * Role:
 * - Runtime healing reasoning layer
 * - Analyze runtime health signals
 * - Produce healing intelligence
 *
 * Principle:
 * Intelligence observes.
 * Healing Engine executes.
 */


import {
    RuntimeRegistry
} from "./RuntimeRegistry";


import {
    RuntimeSelfHealingEngine
} from "./RuntimeSelfHealingEngine";


import {
    RuntimeHealingEventBridge
} from "./RuntimeHealingEventBridge";


import {
    RuntimeHealingEventAnalyzer
} from "./RuntimeHealingEventAnalyzer";





export interface RuntimeHealingInsight {

    timestamp:number;

    healthy:boolean;

    issueCount:number;

    severity:
        | "NONE"
        | "LOW"
        | "MEDIUM"
        | "HIGH"
        | "CRITICAL";


    recommendations:string[];

    healingRequired:boolean;

}





export interface RuntimeHealingIntelligenceReport {

    generatedAt:number;

    insight:RuntimeHealingInsight;

    healed:boolean;

    healingResult?:unknown;

}





export class RuntimeHealingIntelligenceService {



    private readonly history:
        RuntimeHealingIntelligenceReport[] = [];



    private readonly eventBridge:
        RuntimeHealingEventBridge;



    private readonly eventAnalyzer:
        RuntimeHealingEventAnalyzer;



    private readonly runtimeRegistry:
        RuntimeRegistry;



    private readonly healingEngine:
        RuntimeSelfHealingEngine;






    constructor(

        runtimeRegistry:
            RuntimeRegistry

    ){


        this.runtimeRegistry =
            runtimeRegistry;


        this.healingEngine =
            new RuntimeSelfHealingEngine(
                runtimeRegistry
            );


        this.eventBridge =
            new RuntimeHealingEventBridge();


        this.eventAnalyzer =
            new RuntimeHealingEventAnalyzer();


    }









    /**
     * Analyze current Runtime condition
     */
    analyze():
        RuntimeHealingInsight {



        const reports =
            this.runtimeRegistry
                .healthReports();





        const healthIssues =
            reports.filter(


                report =>

                    report.status !== "HEALTHY"


            ).length;






        const eventSignal =
            this.eventAnalyzer
                .analyze();







        const issueCount =
            healthIssues
            +
            eventSignal.issueCount;







        let severity:
            RuntimeHealingInsight["severity"] =
                "NONE";







        if(
            eventSignal.severity !== "NONE"
        ){

            severity =
                eventSignal.severity;

        }
        else if(issueCount > 0){

            severity =
                "LOW";

        }







        if(issueCount >= 3){

            severity =
                "MEDIUM";

        }






        if(issueCount >= 5){

            severity =
                "HIGH";

        }






        if(issueCount >= 10){

            severity =
                "CRITICAL";

        }






        return {


            timestamp:
                Date.now(),


            healthy:

                issueCount === 0,


            issueCount,


            severity,


            healingRequired:

                eventSignal.healingRequired
                ||
                issueCount > 0,



            recommendations:

                this.createRecommendations(

                    issueCount,

                    severity

                )


        };


    }









    /**
     * Execute intelligent healing flow
     */
    heal():
        RuntimeHealingIntelligenceReport {



        const insight =
            this.analyze();





        let healed =
            false;



        let healingResult:
            unknown;






        if(
            insight.healingRequired
        ){


            const reports =
                this.runtimeRegistry
                    .healthReports();





            healingResult =

                this.healingEngine.heal(

                    reports

                );





            healed =
                true;


        }








        const report:
            RuntimeHealingIntelligenceReport =

        {


            generatedAt:
                Date.now(),


            insight,


            healed,


            healingResult


        };






        this.history.push(

            report

        );





        this.eventBridge.publish(

            report

        );





        if(healed){


            this.eventBridge.publishHealingResult(

                report

            );


        }






        return report;


    }









    historyRecords():

        RuntimeHealingIntelligenceReport[] {


        return [

            ...this.history

        ];


    }









    private createRecommendations(

        count:number,

        severity:
            RuntimeHealingInsight["severity"]

    ):string[] {



        const result:string[] = [];





        if(count === 0){


            result.push(

                "Runtime operating normally."

            );


            return result;

        }







        result.push(

            `Detected ${count} runtime health issue(s).`

        );








        switch(severity){



            case "LOW":

                result.push(

                    "Monitor runtime state."

                );

                break;




            case "MEDIUM":

                result.push(

                    "Run automatic healing analysis."

                );

                break;




            case "HIGH":

                result.push(

                    "Execute runtime healing workflow."

                );

                break;




            case "CRITICAL":

                result.push(

                    "Require immediate runtime intervention."

                );

                break;


        }







        return result;


    }
}
