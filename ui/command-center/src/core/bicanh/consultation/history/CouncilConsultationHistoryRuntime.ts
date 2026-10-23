import type {
  BicanhConsultationResponse,
} from "../BicanhConsultationContract";

import {
  CouncilConsultationHistoryStore,
} from "./CouncilConsultationHistoryStore";

export class CouncilConsultationHistoryRuntime {
  private readonly store:
    CouncilConsultationHistoryStore;

  constructor(
    store?: CouncilConsultationHistoryStore,
  ) {
    this.store =
      store ??
      new CouncilConsultationHistoryStore();
  }

  record(
    requester: string,
    consultation: BicanhConsultationResponse,
  ) {
    return this.store.record(
      requester,
      consultation,
    );
  }

  history(
    requester?: string,
    limit?: number,
  ) {
    return this.store.query({
      requester,
      limit,
    });
  }

  all() {
    return this.store.all();
  }

  clear(): void {
    this.store.clear();
  }
}
