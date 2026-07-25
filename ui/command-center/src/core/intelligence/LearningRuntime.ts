// src/core/intelligence/LearningRuntime.ts


import {
    LearningService
} from "../learning/LearningService";



import {
    MemoryAnalyzer
} from "../memory/MemoryAnalyzer";



import type {
    MemoryRecord
} from "../memory/MemoryRecord";





/**
 * MysticOS Learning Runtime
 *
 * Connects Memory Intelligence
 * with Learning System.
 */
export class LearningRuntime {



    id = "learning-runtime";



    private analyzer:
        MemoryAnalyzer;



    private learningService:
        LearningService;



    private running:
        boolean = false;






    constructor(){


        this.analyzer =
            new MemoryAnalyzer();



        this.learningService =
            new LearningService();

    }






    /**
     * Runtime lifecycle
     */
    async initialize():

    Promise<void>{


        await this.learningService.initialize();



        console.log(
            "[LearningRuntime] initialized"
        );

    }






    async start():

    Promise<void>{


        await this.learningService.start();



        this.running = true;



        console.log(
            "[LearningRuntime] ONLINE"
        );

    }






    async stop():

    Promise<void>{


        this.running = false;



        await this.learningService.stop();



        console.log(
            "[LearningRuntime] stopped"
        );

    }






    async dispose():

    Promise<void>{


        await this.learningService.dispose();



        this.running = false;



        console.log(
            "[LearningRuntime] disposed"
        );

    }







    /**
     * Process memories into learning
     */
    process(
        memories: MemoryRecord[]
    ){



        if(!this.running){


            throw new Error(

                "LearningRuntime is not running"

            );

        }




        const insight =

            this.analyzer.analyze(
                memories
            );




        return this.learningService.learn(
            insight
        );

    }







    /**
     * Access learning results
     */
    getLearningService(){

        return this.learningService;

    }



}