import type {
    MemoryRecord
} from "../contracts/MemoryRecordContract";


export class MemoryVault {

    private memories: MemoryRecord[] = [];


    store(
        memory: MemoryRecord
    ) {

        this.memories.push(memory);

    }


    snapshot() {

        return {

            version: "1.0",

            timestamp: Date.now(),

            records: this.memories

        };

    }


    restore(
        records: MemoryRecord[]
    ) {

        this.memories = records;

    }


    all() {

        return this.memories;

    }

}
