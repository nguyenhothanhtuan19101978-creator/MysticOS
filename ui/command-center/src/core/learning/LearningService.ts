// src/core/learning/LearningService.ts


import {
    LearningEngine
} from "./LearningEngine";



import type {
    LearningRecord
} from "./LearningRecord";



import type {
    MemoryInsight
} from "../memory/MemoryAnalyzer";





/**
 * MysticOS Learning Service
 *
 * Manages learning lifecycle.
 */
export class LearningService {



    id = "learning-service";



    private engine:
        LearningEngine;



    private records:
        Map<string, LearningRecord>;






    constructor(){


        this.engine =
            new LearningEngine();



        this.records =
            new Map();

    }






    /**
     * Lifecycle
     */
    async initialize(): Promise<void>{


        console.log(
            "[LearningService] initialized"
        );

    }






    async start(): Promise<void>{


        console.log(
            "[LearningService] started"
        );

    }






    async stop(): Promise<void>{


        console.log(
            "[LearningService] stopped"
        );

    }






    async dispose(): Promise<void>{


        this.records.clear();


        console.log(
            "[LearningService] disposed"
        );

    }







    /**
     * Process learning
     */
    learn(
        insight: MemoryInsight
    ):
    LearningRecord {


        const record =

            this.engine.learn(
                insight
            );



        this.records.set(
            record.id,
            record
        );



        return record;

    }







    /**
     * Get learning record
     */
    get(
        id:string
    ):
    LearningRecord | undefined {


        return this.records.get(
            id
        );

    }







    /**
     * Get all learning
     */
    getAll():

    LearningRecord[] {


        return Array.from(
            this.records.values()
        );

    }







    count():

    number {


        return this.records.size;

    }



}