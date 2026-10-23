
import {
  CouncilDecisionMemoryStore,
} from "./CouncilDecisionMemoryStore";

export class CouncilDecisionMemoryRuntime {

  private readonly store:
    CouncilDecisionMemoryStore;

  private started =
    false;

  constructor(
    store?:
      CouncilDecisionMemoryStore,
  ) {

    this.store =
      store ??
      new CouncilDecisionMemoryStore();

  }

  start():
    CouncilDecisionMemoryStore {

    this.started =
      true;

    return this.store;

  }

  current():
    CouncilDecisionMemoryStore {

    return this.store;

  }

  isStarted():
    boolean {

    return this.started;

  }

}

