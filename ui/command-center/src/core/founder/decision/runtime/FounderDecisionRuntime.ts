import { FounderDecision } from "../FounderDecision";


export class FounderDecisionRuntime {

  private activeDecisions =
    new Map<string, FounderDecision>();


  register(
    decision: FounderDecision,
  ): void {

    this.activeDecisions.set(
      decision.id,
      decision,
    );
  }


  get(
    id: string,
  ): FounderDecision | undefined {

    return this.activeDecisions.get(id);
  }


  list(): FounderDecision[] {

    return Array.from(
      this.activeDecisions.values(),
    );
  }


  remove(
    id: string,
  ): boolean {

    return this.activeDecisions.delete(id);
  }


  clear(): void {

    this.activeDecisions.clear();
  }
}