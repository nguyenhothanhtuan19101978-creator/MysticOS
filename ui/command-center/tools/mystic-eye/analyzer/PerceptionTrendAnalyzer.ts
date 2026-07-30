/**
 * Mystic Eye Perception Trend Analyzer
 *
 * MXA-EYE-001.A.7
 *
 * Responsibility:
 * Compare perception snapshots.
 *
 * No decision authority.
 */


export class PerceptionTrendAnalyzer {


    analyze(
        history:any[]
    ){


        if(
            history.length === 0
        ){

            return {

                source:
                    "MYSTIC_TREND_ANALYZER",

                status:
                    "NO_DATA",

                trends:[]

            };

        }



        const latest =
            history[
                history.length - 1
            ];



        const previous =
            history.length > 1
            ?
            history[
                history.length - 2
            ]
            :
            null;



        const trends:any[] = [];



        if(
            latest.snapshot.health
            ===
            "WARNING"
        ){

            trends.push({

                area:
                    "SYSTEM_HEALTH",

                signal:
                    "WARNING_PRESENT"

            });

        }



        if(
            previous
        ){

            trends.push({

                area:
                    "HISTORY",

                signal:
                    "CHANGE_DETECTED"

            });

        }



        return {


            source:
                "MYSTIC_TREND_ANALYZER",


            status:
                "ANALYZED",


            snapshots:

            {

                total:
                    history.length

            },


            trends


        };


    }


}
