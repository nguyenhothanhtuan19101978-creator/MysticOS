import {
    RuntimeScanner
} from "./RuntimeScanner";


import {
    RuntimeClassifier
} from "./RuntimeClassifier";


import {
    RuntimeUnknownAnalyzer
} from "./RuntimeUnknownAnalyzer";


import {
    RuntimeFusionEngine
} from "./RuntimeFusionEngine";


import {
    RuntimeGraphBuilder
} from "./RuntimeGraphBuilder";


import {
    RuntimeReport,
    RuntimeReportData
} from "./RuntimeReport";





export interface RuntimeDiscoveryResult {


    report:RuntimeReportData;


    unknownInsights:RuntimeUnknownInsight[];


}







export interface RuntimeDiscoveryOptions {


    root:string;


}









export class RuntimeDiscoveryRunner {





    static run(

        options:RuntimeDiscoveryOptions

    ):RuntimeDiscoveryResult {





        const scanner =

            new RuntimeScanner();





        const files =

            scanner.scan({

                root:

                    options.root

            });









        const classifier =

            new RuntimeClassifier();





        const classified =

            classifier.classify(

                files.files

            );









        const unknownAnalyzer =

            new RuntimeUnknownAnalyzer();





        const unknownInsights =

            unknownAnalyzer.analyze(

                files.files

            );









        const fusionEngine =

            new RuntimeFusionEngine();





        const fused =

            fusionEngine.fuse(

                classified,

                unknownInsights

            );









        const graphBuilder =

            new RuntimeGraphBuilder();





        const graph =

            graphBuilder.build(

                fused

            );









        const report =

            RuntimeReport.generate({

                graph,

                unknownInsights

            });









        return {


            report,


            unknownInsights



        };



    }



}