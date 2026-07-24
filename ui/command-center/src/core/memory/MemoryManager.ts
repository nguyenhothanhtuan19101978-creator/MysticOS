// src/core/memory/MemoryManager.ts


import {

    MemoryStore

}

from "./MemoryStore";


import {

    MemoryQuery

}

from "./MemoryQuery";





class MemoryManager {



private store:

MemoryStore;



private query:

MemoryQuery;





constructor(){


    this.store =

        new MemoryStore();



    this.query =

        new MemoryQuery();


}





remember(

    memory:any

){


    this.store.add(

        memory

    );


}





recall(

    entityId:string

){


    return this.store

        .findByEntity(

            entityId

        );


}





search(

    keyword:string

){


    return this.query.search(

        this.store.all(),

        keyword

    );


}





}





export const memoryManager =

new MemoryManager();