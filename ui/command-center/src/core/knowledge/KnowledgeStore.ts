// src/core/knowledge/KnowledgeStore.ts


import type {
    KnowledgeRecord
} from "./KnowledgeRecord";







/**
 * MysticOS Knowledge Store
 *
 * Persistent knowledge container.
 */
export class KnowledgeStore {



    private records:

        Map<string, KnowledgeRecord>;






    constructor(){


        this.records =
            new Map();

    }








    /**
     * Add knowledge
     */
    add(

        knowledge:KnowledgeRecord

    ):

    KnowledgeRecord {


        this.records.set(

            knowledge.id,

            knowledge

        );


        return knowledge;

    }







    /**
     * Get knowledge by id
     */
    get(

        id:string

    ):

    KnowledgeRecord | undefined {


        return this.records.get(
            id
        );

    }







    /**
     * Search knowledge
     */
    find(

        predicate:

        (
            knowledge:KnowledgeRecord
        )=>boolean

    ):

    KnowledgeRecord[] {


        return Array.from(

            this.records.values()

        )
        .filter(

            predicate

        );

    }







    /**
     * Get all knowledge
     */
    all():

    KnowledgeRecord[] {


        return Array.from(

            this.records.values()

        );

    }







    /**
     * Remove knowledge
     */
    remove(

        id:string

    ):

    boolean {


        return this.records.delete(
            id
        );

    }







    /**
     * Clear knowledge
     */
    clear():

    void {


        this.records.clear();

    }







    /**
     * Count
     */
    count():

    number {


        return this.records.size;

    }



}