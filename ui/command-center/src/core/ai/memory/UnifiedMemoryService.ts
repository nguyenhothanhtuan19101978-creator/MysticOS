import {
    memoryStore
} from "./MemoryStore";


import {
    ExperienceProcessor
} from "./ExperienceProcessor";


import {
    KnowledgeProcessor
} from "./KnowledgeProcessor";


import {
    InsightProcessor
} from "./InsightProcessor";


import {
    memoryEventPublisher
} from "./events";


import type {
    ExecutionResult
} from "../execution/ExecutionResult";


import type {
    MemoryRecord
} from "./MemoryRecord";



class UnifiedMemoryService {


    private experience =
        new ExperienceProcessor();



    private knowledge =
        new KnowledgeProcessor();



    private insight =
        new InsightProcessor();




    remember(
        memory: MemoryRecord
    ){

        memoryStore.add(
            memory
        );


        memoryEventPublisher.publishCreated(
            memory
        );


        return memory;

    }




    learn(
        result: ExecutionResult
    ){


        const memory =
            this.experience.process(
                result
            );


        this.remember(
            memory
        );


        return memory;

    }





    addKnowledge(
        agentId: string,
        content: any
    ){


        const memory =
            this.knowledge.create(
                agentId,
                content
            );


        this.remember(
            memory
        );


        return memory;

    }





    addInsight(
        agentId: string,
        insight: any
    ){


        const memory =
            this.insight.create(
                agentId,
                insight
            );


        this.remember(
            memory
        );


        return memory;

    }





        recall(
        agentId: string
    ){

        return memoryStore.getByAgent(
            agentId
        );

    }



    getAll(){

        return memoryStore.getAll();

    }



    count(){

        return memoryStore.count();

    }



}



export const memoryService =
    new UnifiedMemoryService();