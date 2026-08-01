import {
    RuntimeScanner
} from "./RuntimeScanner";


import {
    RuntimeClassifier
} from "./RuntimeClassifier";


import {
    RuntimeGraphBuilder
} from "./RuntimeGraphBuilder";


import {
    RuntimeReport,
    RuntimeReportData
} from "./RuntimeReport";



export interface RuntimeDiscoveryResult {


    report:RuntimeReportData;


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







        const graphBuilder =
            new RuntimeGraphBuilder();



        const graph =
            graphBuilder.build(

                classified

            );







        const report =
            RuntimeReport.generate(

                graph

            );







        return {


            report


        };


    }



}
