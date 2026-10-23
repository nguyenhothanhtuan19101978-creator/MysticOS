import type {
  ReasoningMemoryRecord
} from "./ReasoningMemoryRecord";

import {
  ReasoningMemoryStore
} from "./ReasoningMemoryStore";


export class ReasoningMemoryService {


  private store:
    ReasoningMemoryStore;


  constructor(){

    this.store =
      new ReasoningMemoryStore();

  }


  remember(
    record:
      ReasoningMemoryRecord
  ){

    this.store.save(
      record
    );

  }


  history(){

    return this.store.getHistory();

  }

}
