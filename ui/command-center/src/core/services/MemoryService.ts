// src/core/services/MemoryService.ts


import {
    MemoryStore
} from "../memory/MemoryStore";



import type {
    MemoryRecord
} from "../memory/MemoryRecord";





export class MemoryService {



    id = "memory-service";



    private store:
        MemoryStore;



    private online:
        boolean = false;






    constructor(){

        this.store =
            new MemoryStore();

    }






    async initialize(): Promise<void>{


        console.log(
            "[MemoryService] initializing..."
        );


        this.online = false;


    }






    async start(): Promise<void>{


        console.log(
            "[MemoryService] starting..."
        );



        const systemMemory:
            MemoryRecord = {


            id:
                crypto.randomUUID(),


            key:
                "system.memory.initialized",


            type:
                "SYSTEM",


            content:
                "MysticOS Memory Core activated",


            value:
                "Memory Runtime Online",


            source:
                "MemoryService",


            entityId:
                "mysticos-core",


            timestamp:
                Date.now(),


            createdAt:
                Date.now(),


            updatedAt:
                Date.now(),


            importance:
                100


        };



        this.store.add(
            systemMemory
        );



        this.online = true;



        console.log(
            "[MemoryService] ONLINE"
        );

    }






    async stop(): Promise<void>{


        this.online = false;


        console.log(
            "[MemoryService] stopped"
        );

    }






    async dispose(): Promise<void>{


        this.store.clear();


        this.online = false;


        console.log(
            "[MemoryService] disposed"
        );

    }







    isOnline():

    boolean {


        return this.online;

    }







    remember(
        memory: MemoryRecord
    ):


    MemoryRecord {


        return this.store.add(
            memory
        );

    }







    recall(
        id:string
    ):


    MemoryRecord | undefined {


        return this.store.get(
            id
        );

    }







    search(
        predicate:
        (
            memory:MemoryRecord
        )=>boolean
    ):


    MemoryRecord[] {


        return this.store.find(
            predicate
        );

    }







    getAll():

    MemoryRecord[] {


        return this.store.all();

    }







    count():

    number {


        return this.store.count();

    }



}