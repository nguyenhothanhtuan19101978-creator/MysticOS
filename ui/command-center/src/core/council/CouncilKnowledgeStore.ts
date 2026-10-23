export interface CouncilKnowledgeRecord {

    key: string;

    value: unknown;

    category: string;

    timestamp: number;

}


export class CouncilKnowledgeStore {


    private knowledge =
        new Map<string, CouncilKnowledgeRecord>();


    store(
        record: CouncilKnowledgeRecord
    ) {

        this.knowledge.set(
            record.key,
            record
        );

    }


    get(
        key: string
    ) {

        return this.knowledge.get(key);

    }


    all() {

        return Array.from(
            this.knowledge.values()
        );

    }


}
