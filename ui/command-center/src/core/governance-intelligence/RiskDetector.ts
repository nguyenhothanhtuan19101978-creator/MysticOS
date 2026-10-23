// src/core/governance-intelligence/RiskDetector.ts


export interface RiskResult {


    risk:number;


    level:string;


}





export class RiskDetector {



detect(

    metrics: { score: number }[]

):RiskResult {



    if(metrics.length === 0){

        return {


            risk:0,


            level:"normal"



        };

    }





    const average =


        metrics.reduce(

            (

                total,

                item

            ) =>

            total + item.score,

            0

        )

        /

        metrics.length;





    const risk =

        Math.max(

            0,

            1 - average

        );





    return {


        risk,


        level:

        risk > 0.5

        ?

        "high"

        :

        "normal"



    };



}



}
