import type {
    ArchitectureMemoryRecord
}
from "./ArchitectureMemoryRecord";


export class ArchitectureMemoryStore {


    private memories:
        ArchitectureMemoryRecord[] = [];



    remember(
        record: ArchitectureMemoryRecord
    ){

        this.memories.push(
            record
        );

    }



    findPattern(
        keyword:string
    ){

        return this.memories.filter(

            memory =>

                memory.detectedIssue
                    .toLowerCase()
                    .includes(
                        keyword.toLowerCase()
                    )

        );

    }



    all(){

        return this.memories;

    }


}