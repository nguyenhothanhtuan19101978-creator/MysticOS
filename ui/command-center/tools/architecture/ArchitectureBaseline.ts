/**
 * MysticOS Architecture Governance
 *
 * ArchitectureBaseline
 *
 * Creates and manages approved
 * architecture snapshots.
 */


import fs from "fs";
import path from "path";



export interface ArchitectureMetrics {


    filesScanned:number;


    cycles:number;


    layerViolations:number;


}




export interface ArchitectureBaseline {


    version:string;


    created:string;


    metrics:ArchitectureMetrics;


    rules:{

        architectureModel:string;

        adr:string[];

    };

}




export class ArchitectureBaselineManager {



    private baselinePath:string;



    constructor(){

        this.baselinePath =
            path.resolve(
                "tools/architecture/baseline/architecture-baseline.json"
            );

    }





    createBaseline(
        metrics:ArchitectureMetrics
    ):


    ArchitectureBaseline {


        const baseline:ArchitectureBaseline = {


            version:
            "MCK-019.C.6",



            created:
            new Date()
            .toISOString(),



            metrics,



            rules:
            {

                architectureModel:
                "v4",


                adr:
                [
                    "ADR-001"
                ]

            }


        };



        this.ensureDirectory();



        fs.writeFileSync(

            this.baselinePath,

            JSON.stringify(
                baseline,
                null,
                4
            ),

            "utf-8"

        );



        return baseline;

    }






    loadBaseline():
    ArchitectureBaseline|null {


        if(
            !fs.existsSync(
                this.baselinePath
            )
        ){

            return null;

        }



        const content =
            fs.readFileSync(
                this.baselinePath,
                "utf-8"
            );



        return JSON.parse(
            content
        );

    }







    compare(
        current:ArchitectureMetrics
    )
    {

        const baseline =
            this.loadBaseline();



        if(
            !baseline
        ){

            return {

                status:
                "NO_BASELINE",

                differences:
                []

            };

        }



        const differences:string[] =
        [];



        if(
            baseline.metrics.cycles
            !==
            current.cycles
        ){

            differences.push(
                "Circular dependency changed"
            );

        }



        if(
            baseline.metrics.layerViolations
            !==
            current.layerViolations
        ){

            differences.push(
                "Layer violations changed"
            );

        }



        return {


            status:
            differences.length === 0
            ?
            "MATCH"
            :
            "CHANGED",



            differences


        };

    }






    private ensureDirectory(){

        const directory =
            path.dirname(
                this.baselinePath
            );



        if(
            !fs.existsSync(
                directory
            )
        ){

            fs.mkdirSync(
                directory,
                {
                    recursive:true
                }
            );

        }

    }



}