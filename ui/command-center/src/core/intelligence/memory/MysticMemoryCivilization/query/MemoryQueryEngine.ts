import {
    MemoryIndex
} from "./MemoryIndex";


export class MemoryQueryEngine {

    private index: MemoryIndex;


    constructor(
        index: MemoryIndex
    ) {

        this.index = index;

    }


    query(
        subject: string
    ) {

        return this.index.find(
            subject
        );

    }

}