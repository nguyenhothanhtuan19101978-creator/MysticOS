import { describe, expect, it } from "vitest";

import { FounderDecisionFactory } from "../FounderDecisionFactory";
import { FounderDecisionRuntime } from "../runtime/FounderDecisionRuntime";


describe("FounderDecisionRuntime", () => {

  it("registers and retrieves decisions", () => {

    const factory =
      new FounderDecisionFactory();

    const runtime =
      new FounderDecisionRuntime();


    const decision =
      factory.create(
        "Bind founder decision runtime",
        {
          layer: "runtime",
        },
        "Runtime continuity validation",
      );


    runtime.register(decision);


    const stored =
      runtime.get(decision.id);


    expect(stored)
      .toEqual(decision);

  });


  it("lists active decisions", () => {

    const factory =
      new FounderDecisionFactory();

    const runtime =
      new FounderDecisionRuntime();


    const decision =
      factory.create(
        "Runtime listing",
        {},
        "Validation",
      );


    runtime.register(decision);


    expect(runtime.list())
      .toHaveLength(1);

  });


  it("removes decisions", () => {

    const factory =
      new FounderDecisionFactory();

    const runtime =
      new FounderDecisionRuntime();


    const decision =
      factory.create(
        "Remove runtime decision",
        {},
        "Validation",
      );


    runtime.register(decision);

    expect(
      runtime.remove(decision.id),
    )
      .toBe(true);


    expect(
      runtime.get(decision.id),
    )
      .toBeUndefined();

  });

});