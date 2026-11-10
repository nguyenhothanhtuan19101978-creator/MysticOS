/**
 * MysticOS Architecture Intelligence
 *
 * ArchitectureIntelligenceRunner
 *
 * MCK-019.C.6.6.1.4
 *
 * Intelligence Pipeline:
 *
 * ArchitectureReport
 *        |
 *        v
 * ArchitectureScore
 *        |
 *        v
 * RiskAnalyzer
 *        |
 *        v
 * ArchitectureHistory
 *        |
 *        v
 * TrendAnalyzer
 *        |
 *        v
 * ArchitectureInsight
 *        |
 *        v
 * EvolutionAnalyzer
 *
 */


import {
    ArchitectureReportData
} from "./ArchitectureReport";


import {
    ArchitectureScore
} from "./ArchitectureScore";


import {
    RiskAnalyzer
} from "./RiskAnalyzer";


import {
    TrendAnalyzer,
    ArchitectureSnapshot as TrendSnapshot
} from "./TrendAnalyzer";


import {
    ArchitectureInsight
} from "./ArchitectureInsight";


import {
    ArchitectureHistory,
    ArchitectureSnapshot
} from "./ArchitectureHistory";


import {
    EvolutionAnalyzer,
    EvolutionResult
} from "./EvolutionAnalyzer";





export interface ArchitectureIntelligenceResult {
    score: ReturnType<typeof ArchitectureScore.calculate>;
    risk: ReturnType<typeof RiskAnalyzer.analyze>;
    trend: ReturnType<typeof TrendAnalyzer.analyze>;
    insight: ReturnType<typeof ArchitectureInsight.generate>;
    evolution: EvolutionResult;
    snapshot: ArchitectureSnapshot;
}




export class ArchitectureIntelligenceRunner {





    static run(
        report:ArchitectureReportData
    ):
    ArchitectureIntelligenceResult {



        // =====================================
        // Validate Architecture Report
        // =====================================


        this.validateReport(
            report
        );






        // =====================================
        // Architecture Score
        // =====================================


        const score =
            ArchitectureScore.calculate({

                files:
                    report.summary.files,


                imports:
                    report.summary.imports,


                cycles:
                    report.summary.cycles,


                // Governance affects current health scoring only after it has
                // been evaluated. Legacy callers retain their historical behavior.
                violations:
                    report.governance.evaluated
                        ? report.effectiveLayerViolations.length
                        : report.summary.violations,


                hotspots:
                    report.hotspots.length

            });







        this.validateScore(
            score.score
        );








        // =====================================
        // Risk Analysis
        // =====================================


        const risk =
            RiskAnalyzer.analyze({

                files:
                    report.summary.files,


                imports:
                    report.summary.imports,


                cycles:
                    report.cycles,


                // Keep raw violations in the report for audit, but do not classify
                // explicitly approved edges as active architecture risks.
                violations:
                    report.governance.evaluated
                        ? report.effectiveLayerViolations
                        : report.layerViolations,


                hotspots:
                    report.hotspots

            });









        // =====================================
        // History
        // =====================================


        const historyManager =
            new ArchitectureHistory();



        const history =
            historyManager.load();








        // =====================================
        // Current Snapshot
        // =====================================


        const snapshot:
        ArchitectureSnapshot =
        {


            timestamp:
                new Date()
                    .toISOString(),



            score:
                score.score,



            health:
                score.health,



            risk:
                risk.level,



            trend:
                "STABLE",



            files:
                report.summary.files,



            imports:
                report.summary.imports,



            cycles:
                report.summary.cycles,



            violations:
                report.summary.violations


        };









        // =====================================
        // Trend History
        // =====================================


        const trendHistory:
        TrendSnapshot[] =
        [

            ...history.map(
                item =>
                ({

                    timestamp:
                        item.timestamp,


                    files:
                        item.files,


                    imports:
                        item.imports,


                    cycles:
                        item.cycles,


                    violations:
                        item.violations,


                    score:
                        item.score

                })
            ),



            {

                timestamp:
                    snapshot.timestamp,


                files:
                    snapshot.files,


                imports:
                    snapshot.imports,


                cycles:
                    snapshot.cycles,


                violations:
                    snapshot.violations,


                score:
                    snapshot.score

            }

        ];








        // =====================================
        // Trend Analysis
        // =====================================


        const trend =
            TrendAnalyzer.analyze(
                trendHistory
            );




        snapshot.trend =
            trend.direction;









        // =====================================
        // Insight
        // =====================================


        const insight =
            ArchitectureInsight.generate(

                score,

                risk,

                trend

            );









        // =====================================
        // Save History
        // =====================================


        historyManager.save(
            snapshot
        );









        // =====================================
        // Evolution
        // =====================================


        const evolution =
            EvolutionAnalyzer.analyze(

                historyManager.load()

            );









        return {


            score,


            risk,


            trend,


            insight,


            evolution,


            snapshot


        };


    }









    private static validateReport(
        report:ArchitectureReportData
    ):void {



        const values = [

            report.summary.files,

            report.summary.imports,

            report.summary.cycles,

            report.summary.violations

        ];



        for(
            const value of values
        ){

            if(
                !Number.isFinite(value)
            ){

                throw new Error(
                    "Invalid architecture report metric detected."
                );

            }

        }


    }









    private static validateScore(
        score:number
    ):void {



        if(
            !Number.isFinite(score)
        ){

            throw new Error(
                "Architecture score calculation returned invalid value."
            );

        }


    }





}