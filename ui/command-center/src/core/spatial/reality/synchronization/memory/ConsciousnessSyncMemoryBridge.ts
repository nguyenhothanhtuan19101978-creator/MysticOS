import {
ConsciousnessSyncMemoryRepository
}
from "./ConsciousnessSyncMemoryRepository";


import type {
ConsciousnessSyncMemoryRecord
}
from "./ConsciousnessSyncMemoryRecord";



export class ConsciousnessSyncMemoryBridge {



    private repository =
    new ConsciousnessSyncMemoryRepository();



    store(
        record:
        ConsciousnessSyncMemoryRecord
    ){


        this.repository.save(record);


        return record;


    }



    timeline(){


        return this.repository.history();


    }



}
