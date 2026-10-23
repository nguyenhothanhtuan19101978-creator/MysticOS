import { FounderCouncilRuntime } from "./FounderCouncilRuntime";

export class FounderCouncilBootstrap {

  private readonly runtime: FounderCouncilRuntime;

  constructor(
    runtime?: FounderCouncilRuntime,
  ) {
    this.runtime =
      runtime ??
      new FounderCouncilRuntime();
  }


  start(): FounderCouncilRuntime {

    this.runtime.start();

    return this.runtime;
  }


  current(): FounderCouncilRuntime {

    return this.runtime;
  }
}