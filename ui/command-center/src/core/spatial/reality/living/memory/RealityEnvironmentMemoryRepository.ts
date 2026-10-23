import type {
RealityEnvironmentMemoryRecord
}
from "./RealityEnvironmentMemoryRecord";



export class RealityEnvironmentMemoryRepository {


    private records:
    RealityEnvironmentMemoryRecord[] = [];



    save(
        record:
        RealityEnvironmentMemoryRecord
    ){

        this.records.push(record);

    }



    getAll(){

        return this.records;

    }


}
