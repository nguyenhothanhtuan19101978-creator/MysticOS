import type {
  MemoryRecord
} from "./MemoryRecord";


import {
  MemoryType
} from "./MemoryRecord";


import {
  MemoryStore
} from "./MemoryStore";



export class MemoryManager {



  private store:
    MemoryStore;



  constructor(
    store: MemoryStore
  ){

    this.store = store;

  }



  remember(

    content: string,

    type: MemoryType =
      MemoryType.CONVERSATION

  ): MemoryRecord {



    const now =
      Date.now();



    const memory: MemoryRecord = {



      id:
        crypto.randomUUID(),



      key:
        crypto.randomUUID(),



      type,



      content,



      timestamp:
        now,



      createdAt:
        now,



      updatedAt:
        now,



      importance:
        0.5


    };



    this.store.save(
      memory
    );



    return memory;


  }



  memories(){


    return this.store.getAll();


  }


}