import type {
ConsciousnessSyncMemoryRecord
}
from "./ConsciousnessSyncMemoryRecord";



export class ConsciousnessSyncMemoryRepository {



    private records:
    ConsciousnessSyncMemoryRecord[] = [];



    save(
        record:
        ConsciousnessSyncMemoryRecord
    ){

        this.records.push(record);

    }



    history(){

        return this.records;

    }


}
