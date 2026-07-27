/**
 * MysticOS Architecture Analyzer
 *
 * DependencyScanner
 *
 * Scans TypeScript source files
 * and builds ImportGraph.
 */


import fs from "fs";
import path from "path";

import {
    ImportGraph
} from "./ImportGraph";



export interface ScannerOptions {

    root:string;

    extensions?:string[];

}



export class DependencyScanner {


    private graph:
    ImportGraph;



    private extensions:
    string[];



    constructor(){

        this.graph =
            new ImportGraph();


        this.extensions =
        [
            ".ts",
            ".tsx"
        ];

    }



    /**
     * Start scanning
     */
    scan(
        options:ScannerOptions
    ):
    ImportGraph {


        if(
            options.extensions
        ){

            this.extensions =
                options.extensions;

        }



        this.scanDirectory(
            options.root
        );


        return this.graph;

    }





    /**
     * Recursive directory scan
     */
    private scanDirectory(
        directory:string
    ):void {


        const entries =
            fs.readdirSync(
                directory
            );



        for(
            const entry of entries
        ){


            const fullPath =
                path.join(
                    directory,
                    entry
                );



            const stat =
                fs.statSync(
                    fullPath
                );



            if(
                stat.isDirectory()
            ){

                this.scanDirectory(
                    fullPath
                );

                continue;

            }



            if(
                this.isSupportedFile(
                    fullPath
                )
            ){

                this.scanFile(
                    fullPath
                );

            }

        }

    }





    /**
     * Scan one file
     */
    private scanFile(
        filePath:string
    ):void {


        const content =
            fs.readFileSync(
                filePath,
                "utf8"
            );



        const node =
            this.normalizePath(
                filePath
            );



        this.graph.addNode(
            node
        );



        const imports =
            this.extractImports(
                content
            );



        for(
            const imported of imports
        ){

            const target =
                this.resolveImport(
                    filePath,
                    imported
                );


            this.graph.addDependency(
                node,
                target
            );

        }

    }





    /**
     * Extract import statements
     */
    private extractImports(
        content:string
    ):
    string[] {


        const regex =
        /from\s+["'](.+?)["']/g;


        const result:string[] =
        [];



        let match:



        RegExpExecArray | null;



        while(
            (
                match =
                regex.exec(content)
            ) !== null
        ){

            result.push(
                match[1]
            );

        }



        return result;

    }





    /**
     * Resolve relative import
     */
    private resolveImport(
        source:string,
        imported:string
    ):
    string {


        if(
            imported.startsWith(".")
        ){

            return this.normalizePath(
                path.resolve(
                    path.dirname(source),
                    imported
                )
            );

        }


        return imported;

    }





    /**
     * Normalize file path
     */
    private normalizePath(
        filePath:string
    ):
    string {


        return path
            .normalize(
                filePath
            )
            .replace(
                /\\/g,
                "/"
            );

    }





    /**
     * Check supported extension
     */
    private isSupportedFile(
        filePath:string
    ):
    boolean {


        return this.extensions.some(
            ext =>
                filePath.endsWith(ext)
        );

    }





    /**
     * Get graph
     */
    getGraph():
    ImportGraph {

        return this.graph;

    }


}