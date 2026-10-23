import type {
  FounderInsight,
} from "../awareness/FounderInsight";

import {
  FounderCouncilAwarenessBridge,
} from "./FounderCouncilAwarenessBridge";

import {
  FounderCouncilAwarenessIntegration,
} from "./FounderCouncilAwarenessIntegration";


export class FounderCouncilAwarenessRuntimeBridge {

  private readonly bridge =
    new FounderCouncilAwarenessBridge();

  private readonly integration =
    new FounderCouncilAwarenessIntegration();


  process(
    insight:
      FounderInsight,
  ) {

    const context =
      this.bridge.project(
        insight,
      );

    return this.integration.integrate(
      context,
    );

  }

}