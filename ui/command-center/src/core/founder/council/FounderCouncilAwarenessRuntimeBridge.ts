import type {
  FounderInsight,
} from "../awareness/FounderInsight";

import {
  FounderCouncilAwarenessBridge,
} from "./FounderCouncilAwarenessBridge";

import {
  FounderCouncilAwarenessIntegration,
} from "./FounderCouncilAwarenessIntegration";

import {
  FounderCouncilRuntime,
} from "./FounderCouncilRuntime";


export class FounderCouncilAwarenessRuntimeBridge {


  private readonly bridge =
    new FounderCouncilAwarenessBridge();


  private readonly integration =
    new FounderCouncilAwarenessIntegration();


  constructor(
    private readonly council:
      FounderCouncilRuntime,
  ) {}


  process(
    insight:
      FounderInsight,
  ) {

    const context =
      this.bridge.project(
        insight,
      );


    const result =
      this.integration.integrate(
        context,
      );


    return result;

  }

}