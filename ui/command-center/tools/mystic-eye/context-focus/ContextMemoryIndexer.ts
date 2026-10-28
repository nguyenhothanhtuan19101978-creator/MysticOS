export interface MemoryIndex {

    id: string;

    source: string;

    timestamp: number;

}


export class ContextMemoryIndexer {


    index(context: unknown): MemoryIndex {

        void context;

        return {

            id: crypto.randomUUID(),

            source: "mystic-eye",

            timestamp: Date.now()

        };

    }


}