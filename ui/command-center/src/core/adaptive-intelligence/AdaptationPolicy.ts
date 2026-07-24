// src/core/adaptive-intelligence/AdaptationPolicy.ts


export interface AdaptationDecision {


    strategy:string;


    priority:number;


    timestamp:number;


}





export class AdaptationPolicy {



decide(

    score:number

):AdaptationDecision {



    return {


        strategy:

        score >= 0.7

        ?

        "optimize"

        :

        "stabilize",



        priority:

        score >= 0.7

        ?

        1

        :

        0.5,



        timestamp:

        Date.now()



    };



}



}