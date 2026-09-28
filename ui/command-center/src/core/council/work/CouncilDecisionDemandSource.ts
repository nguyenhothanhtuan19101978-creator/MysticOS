import type {
  CouncilDecisionDemand,
} from "./CouncilDecisionDemandContract";

export interface CouncilDecisionDemandSource {
  publish(demand: CouncilDecisionDemand): void;

  getNextDemand(): Promise<CouncilDecisionDemand | null>;

  size?(): number;

  subscribe?(listener: () => void): () => void;
}

export class CouncilDecisionDemandQueue
  implements CouncilDecisionDemandSource
{
  private readonly demands: CouncilDecisionDemand[] = [];

  private readonly listeners =
    new Set<() => void>();

  publish(
    demand: CouncilDecisionDemand,
  ): void {
    this.demands.push(demand);

    for (const listener of this.listeners) {
      listener();
    }
  }

  async getNextDemand():
    Promise<CouncilDecisionDemand | null> {
    return this.demands.shift() ?? null;
  }

  size(): number {
    return this.demands.length;
  }

  subscribe(
    listener: () => void,
  ): () => void {
    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  }
}

export const councilDecisionDemandQueue =
  new CouncilDecisionDemandQueue();
