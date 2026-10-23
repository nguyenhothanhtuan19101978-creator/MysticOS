import {
    ArchitectureMemoryStore
}
from "./ArchitectureMemoryStore";


import type {
    ArchitectureMemoryRecord
}
from "./ArchitectureMemoryRecord";



export class ArchitectureEvolutionEngine {

    private readonly store: ArchitectureMemoryStore;

    constructor(
        store: ArchitectureMemoryStore,
    ) {
        this.store = store;
    }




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