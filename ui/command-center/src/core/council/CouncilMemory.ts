export interface CouncilMemoryRecord {

    id: string;

    category: string;

    content: unknown;

    timestamp: number;

}


export class CouncilMemory {


    private memories: CouncilMemoryRecord[] = [];


    store(
        record: CouncilMemoryRecord
    ) {

        this.memories.push(record);

    }


    recall(
        category?: string
    ) {

        if (!category) {

            return this.memories;

        }


        return this.memories.filter(
            item =>
                item.category === category
        );

    }

}
