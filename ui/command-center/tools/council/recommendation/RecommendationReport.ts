/**
 * MysticOS Recommendation Report
 *
 * MXA-AUTO-002.B.1
 */


export class RecommendationReport {



    generate(
        recommendations:any[]
    ){


        return {


            councilMode:
                "ADVISORY_ONLY",


            recommendationCount:
                recommendations.length,


            recommendations


        };


    }


}
