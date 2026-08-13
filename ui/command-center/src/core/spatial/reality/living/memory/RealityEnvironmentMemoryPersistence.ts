import {
RealityEnvironmentMemoryRepository
}
from "./RealityEnvironmentMemoryRepository";


import type {
RealityEnvironmentMemoryRecord
}
from "./RealityEnvironmentMemoryRecord";



export class RealityEnvironmentMemoryPersistence {



    private repository =
        new RealityEnvironmentMemoryRepository();



    persist(
        record:
        RealityEnvironmentMemoryRecord
    ){

        this.repository.save(record);


        return record;

    }



    history(){

        return this.repository.getAll();

    }


}
