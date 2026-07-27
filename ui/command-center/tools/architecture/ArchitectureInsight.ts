/**
 * MysticOS Architecture Intelligence
 *
 * ArchitectureInsight
 *
 * Generates architectural intelligence
 * from score, risk and trend analysis.
 */



import {
    ArchitectureScoreResult
} from "./ArchitectureScore";



import {
    RiskAnalysisResult
} from "./RiskAnalyzer";



import {
    TrendResult
} from "./TrendAnalyzer";






export interface ArchitectureInsightResult {


    title:string;


    health:string;


    score:number;


    riskLevel:string;


    trend:string;


    summary:string;


    findings:string[];


    recommendations:string[];


}








export class ArchitectureInsight {





    /**
     * Generate architecture intelligence
     */
    static generate(
        score:ArchitectureScoreResult,
        risk:RiskAnalysisResult,
        trend:TrendResult
    ):
    ArchitectureInsightResult {





        const findings:string[] =
            [];



        const recommendations:string[] =
            [];








        // =========================
        // Score Findings
        // =========================


        findings.push(
            `Architecture health score: ${score.score}/100`
        );





        findings.push(
            `Architecture status: ${score.health}`
        );









        // =========================
        // Risk Findings
        // =========================


        if(
            risk.risks.length === 0
        ){

            findings.push(
                "No architecture risks detected."
            );

        }
        else
        {

            findings.push(
                `${risk.risks.length} architecture risk(s) detected.`
            );


            risk.risks.forEach(
                item =>
                {

                    findings.push(
                        `${item.severity}: ${item.description}`
                    );

                }
            );

        }









        // =========================
        // Trend Findings
        // =========================


        findings.push(
            `Architecture trend: ${trend.direction}`
        );



        trend.insights.forEach(
            insight =>
            {

                findings.push(
                    insight
                );

            }
        );









        // =========================
        // Recommendations
        // =========================


        recommendations.push(
            ...risk.recommendations
        );





        if(
            score.score < 90
        ){

            recommendations.push(
                "Consider architecture optimization initiatives."
            );

        }







        if(
            trend.direction === "DEGRADING"
        ){

            recommendations.push(
                "Review recent architecture changes."
            );

        }









        return {


            title:
            "MysticOS Architecture Intelligence Report",



            health:
                score.health,



            score:
                score.score,



            riskLevel:
                risk.level,



            trend:
                trend.direction,



            summary:
                this.createSummary(
                    score,
                    risk,
                    trend
                ),



            findings,



            recommendations


        };


    }









    private static createSummary(
        score:ArchitectureScoreResult,
        risk:RiskAnalysisResult,
        trend:TrendResult
    ):
    string {


        return (

            `MysticOS architecture is currently `
            +
            `${score.health} `
            +
            `with score ${score.score}/100. `
            +
            `Risk level is ${risk.level}. `
            +
            `Current evolution trend is ${trend.direction}.`

        );


    }





}