import { FounderDecision } from "../FounderDecision";
import { FounderCommandLifecycleAdapter } from "../../command/FounderCommandLifecycleAdapter";


export class FounderDecisionCommandBridge {

  constructor(
    private readonly commandAdapter:
      FounderCommandLifecycleAdapter,
  ) {}


  activate(
    decision: FounderDecision,
  ): unknown {

    return this.commandAdapter.createFromDecision(
      decision,
    );
  }
}