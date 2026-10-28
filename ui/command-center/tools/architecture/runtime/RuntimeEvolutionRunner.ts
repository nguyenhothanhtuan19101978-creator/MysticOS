import {
    RuntimeDiscoveryEvidence,
    RuntimeEvidenceSnapshot
} from "./RuntimeDiscoveryEvidence";


import {
    RuntimeEvolutionAnalyzer,
    RuntimeEvolutionReport
} from "./RuntimeEvolutionAnalyzer";


import {
    RuntimeEvolutionSeverityEngine,
    RuntimeEvolutionAssessment
} from "./RuntimeEvolutionSeverityEngine";







export interface RuntimeEvolutionResult {


    report:RuntimeEvolutionReport;


    assessment:RuntimeEvolutionAssessment;


}








export interface RuntimeEvolutionOptions {


    historyPath?:string;


}









export class RuntimeEvolutionRunner {






    static run(

        options:RuntimeEvolutionOptions = {}

    ):RuntimeEvolutionResult {





        const evidence =

            new RuntimeDiscoveryEvidence(

                options.historyPath

            );








        const history:

        RuntimeEvidenceSnapshot[] =

            evidence.load();









        const analyzer =

            new RuntimeEvolutionAnalyzer();








        const report =

            analyzer.analyze(

                history

            );









        const severityEngine =

            new RuntimeEvolutionSeverityEngine();








        const assessment =

            severityEngine.analyze(

                report

            );









        return {


            report,


            assessment


        };



    }





}