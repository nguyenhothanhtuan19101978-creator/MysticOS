import {
    PerceptionMemoryStore
}
from "./PerceptionMemoryStore";


import {
    TemporalEvidenceMemoryAdapter
}
from "./TemporalEvidenceMemoryAdapter";


import type {
    TemporalEvidenceMemoryRecord
}
from "./TemporalEvidenceMemoryRecord";



export class TemporalEvidenceMemoryService {



    private adapter:
        TemporalEvidenceMemoryAdapter;



    constructor(
        store:
            PerceptionMemoryStore
    ){


        this.adapter =
            new TemporalEvidenceMemoryAdapter(
                store
            );


    }





    capture(
        record:
            TemporalEvidenceMemoryRecord
    ):void {


        this.adapter.save(
            record
        );


    }





    history(){


        return this.adapter;


    }


}
