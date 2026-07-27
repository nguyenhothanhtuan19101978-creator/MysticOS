/**
 * MysticOS Architecture Analyzer
 *
 * ArchitectureRunner
 *
 * Main execution pipeline.
 */


import fs from "fs";
import path from "path";


import {
    DependencyScanner
} from "./DependencyScanner";


import {
    CircularDetector
} from "./CircularDetector";


import {
    LayerValidator
} from "./LayerValidator";


import {
    ArchitectureReport
} from "./ArchitectureReport";



export interface RunnerOptions {

    source:string;

    output?:string;

}



export class ArchitectureRunner {


    run(
        options:RunnerOptions
    ){


        const output =
            options.output ??
            "architecture-report.json";



        console.log(
            "🚀 MysticOS Architecture Analysis Started"
        );



        /*
         * Step 1
         * Dependency Scan
         */
        const scanner =
            new DependencyScanner();



        const graph =
            scanner.scan({

                root:
                    options.source

            });



        console.log(
            `Files scanned: ${graph.getNodes().length}`
        );



        /*
         * Step 2
         * Circular Detection
         */
        const circular =
            new CircularDetector(
                graph
            )
            .detect();



        console.log(
            `Cycles found: ${circular.cycles.length}`
        );



        /*
         * Step 3
         * Layer Validation
         */
        const layers =
            new LayerValidator(
                graph
            )
            .validate();



        console.log(
            `Layer violations: ${layers.violations.length}`
        );



        /*
         * Step 4
         * Generate Report
         */
        const report =
            ArchitectureReport.generate(
                graph,
                circular,
                layers
            );



        /*
         * Step 5
         * Save Evidence
         */
        fs.writeFileSync(
            path.resolve(output),
            JSON.stringify(
                report,
                null,
                4
            ),
            "utf8"
        );



        console.log(
            "✅ Architecture Report Generated"
        );



        return report;

    }


}