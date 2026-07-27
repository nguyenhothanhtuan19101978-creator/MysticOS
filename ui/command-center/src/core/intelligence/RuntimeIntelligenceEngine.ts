// src/core/intelligence/RuntimeIntelligenceEngine.ts


import {

    runtimeEventStream

} from "../events";



import {

    EventPatternAnalyzer

} from "./EventPatternAnalyzer";



import type {

    RuntimeInsight

} from "./RuntimeInsight";







export class RuntimeIntelligenceEngine {



    private analyzer:
        EventPatternAnalyzer;



    private insights:
        RuntimeInsight[] = [];





    private unsubscribe:
        (()=>void) | null = null;







    constructor(){


        this.analyzer =
            new EventPatternAnalyzer();


    }








    start():void {


        if(this.unsubscribe){

            return;

        }



        this.unsubscribe =

            runtimeEventStream.subscribe(

                event => {


                    const insight =

                        this.analyzer.analyze(
                            event
                        );



                    if(insight){


                        this.insights.push(
                            insight
                        );



                        if(
                            this.insights.length > 100
                        ){

                            this.insights.shift();

                        }

                    }


                }

            );


    }







    stop():void {


        if(
            this.unsubscribe
        ){

            this.unsubscribe();

            this.unsubscribe = null;

        }


    }







    getInsights():

    RuntimeInsight[] {


        return [

            ...this.insights

        ];


    }







    latest(

        count:number = 20

    ):RuntimeInsight[] {


        return this.insights.slice(
            -count
        );


    }


}