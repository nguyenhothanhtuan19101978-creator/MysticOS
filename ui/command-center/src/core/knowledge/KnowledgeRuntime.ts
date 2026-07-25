// src/core/knowledge/KnowledgeRuntime.ts


import {
    KnowledgeEngine
} from "./KnowledgeEngine";



import {
    KnowledgeStore
} from "./KnowledgeStore";



import type {
    LearningRecord
} from "../learning/LearningRecord";



import type {
    KnowledgeRecord
} from "./KnowledgeRecord";







/**
 * MysticOS Knowledge Runtime
 *
 * Converts learning into
 * persistent knowledge.
 */
export class KnowledgeRuntime {



    id = "knowledge-runtime";



    private engine:
        KnowledgeEngine;



    private store:
        KnowledgeStore;



    private running:
        boolean = false;







    constructor(){


        this.engine =
            new KnowledgeEngine();



        this.store =
            new KnowledgeStore();


    }







    async initialize():

    Promise<void>{


        console.log(
            "[KnowledgeRuntime] initialized"
        );

    }







    async start():

    Promise<void>{


        this.running = true;


        console.log(
            "[KnowledgeRuntime] ONLINE"
        );

    }







    async stop():

    Promise<void>{


        this.running = false;


        console.log(
            "[KnowledgeRuntime] stopped"
        );

    }







    async dispose():

    Promise<void>{


        this.store.clear();


        this.running = false;


        console.log(
            "[KnowledgeRuntime] disposed"
        );

    }







    /**
     * Convert learning to knowledge
     */
    process(

        learning:LearningRecord

    ):

    KnowledgeRecord {



        if(!this.running){

            throw new Error(
                "KnowledgeRuntime is not running"
            );

        }



        const knowledge =

            this.engine.createKnowledge(
                learning
            );



        return this.store.add(
            knowledge
        );

    }







    getAll():

    KnowledgeRecord[] {


        return this.store.all();

    }







    count():

    number {


        return this.store.count();

    }


}