/**
 * Runtime Health Scorer
 *
 * MXA-EYE-005.A.2
 *
 * Responsibility:
 * Calculate runtime perception health.
 *
 * No decision authority.
 */


export class RuntimeHealthScorer {


    score(
        metric:any
    ){


        let healthScore = 100;



        if(metric.runtime !== "ACTIVE"){

            healthScore -= 50;

        }



        return {


            source:
                "MYSTIC_EYE_HEALTH_SCORER",



            status:
                "CALCULATED",



            health:
                {


                    score:
                        healthScore,


                    status:
                        healthScore >= 80
                            ? "HEALTHY"
                            : "WARNING"



                },



            authority:
                "PERCEPTION_ONLY"



        };


    }


}
