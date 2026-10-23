import {
    CodeFileRegistry
}
from "./CodeFileRegistry";



export interface CodeVisionSnapshot {

    timestamp:string;

    fileCount:number;

    layers:string[];

}



export function createCodeVisionContext(

    registry:CodeFileRegistry

):CodeVisionSnapshot {


    const files =
        registry.getAll();



    return {

        timestamp:
            new Date().toISOString(),


        fileCount:
            files.length,


        layers:
            [
                ...new Set(
                    files.map(
                        f=>f.layer
                    )
                )
            ]

    };

}