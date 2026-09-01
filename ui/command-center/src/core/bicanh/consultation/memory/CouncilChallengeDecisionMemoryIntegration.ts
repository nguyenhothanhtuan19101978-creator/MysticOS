import type {
  CouncilChallengeResponse,
} from "../challenge/CouncilChallengeContract";

import {
  CouncilDecisionMemoryAdapter,
} from "./CouncilDecisionMemoryAdapter";

import {
  CouncilDecisionMemoryStore,
} from "./CouncilDecisionMemoryStore";

import type {
  CouncilDecisionMemoryRecord,
} from "./CouncilDecisionMemoryContract";

export interface CouncilChallengeDecisionMemoryIntegrationRequest {
  readonly memberId: string;
  readonly question: string;
  readonly response: CouncilChallengeResponse;
}

export class CouncilChallengeDecisionMemoryIntegration {
  private readonly adapter:
    CouncilDecisionMemoryAdapter;

  private readonly memory:
    CouncilDecisionMemoryStore;

  constructor(
    memory: CouncilDecisionMemoryStore,
    adapter:
      CouncilDecisionMemoryAdapter =
        new CouncilDecisionMemoryAdapter(),
  ) {
    this.memory = memory;
    this.adapter = adapter;
  }

  record(
    request:
      CouncilChallengeDecisionMemoryIntegrationRequest,
  ): CouncilDecisionMemoryRecord | null {
    const record =
      this.adapter.adapt(
        request.memberId,
        request.question,
        request.response,
      );

    if (record === null) {
      return null;
    }

    this.memory.save(record);

    return record;
  }
}