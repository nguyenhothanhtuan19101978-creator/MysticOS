import {
  MemoryStore
} from "./MemoryStore";



export class MemoryRetriever {


  private store:
    MemoryStore;



  constructor(
    store: MemoryStore
  ){

    this.store = store;

  }



  search(
    keyword:string
  ){


    return this.store
      .getAll()
      .filter(
        memory =>
          memory.content
          .toLowerCase()
          .includes(
            keyword.toLowerCase()
          )
      );

  }

}