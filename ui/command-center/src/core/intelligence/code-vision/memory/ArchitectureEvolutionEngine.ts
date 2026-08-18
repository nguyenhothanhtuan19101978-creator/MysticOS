import {
    ArchitectureMemoryStore
}
from "./ArchitectureMemoryStore";


import type {
    ArchitectureMemoryRecord
}
from "./ArchitectureMemoryRecord";



export class ArchitectureEvolutionEngine {



    constructor(
        private store:
            ArchitectureMemoryStore
    ){}




    learn(
        record:
            ArchitectureMemoryRecord
    ){

        this.store.remember(
            record
        );

    }





    predict(
        issue:string
    ){

        return this.store.findPattern(
            issue
        );

    }


}