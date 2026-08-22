import { describe, expect, it } from "vitest";

import { FounderDecisionFactory } from "../FounderDecisionFactory";
import { FounderDecisionLifecycle } from "../FounderDecisionLifecycle";
import { FounderDecisionStatus } from "../FounderDecisionStatus";


describe("FounderDecisionLifecycle", () => {

  it("creates decision with PROPOSED state", () => {

    const factory = new FounderDecisionFactory();

    const decision = factory.create(
      "Activate founder command reality",
      {
        domain: "founder",
      },
      "Strategic continuity validation",
      10,
      0.95,
    );


    expect(decision.status)
      .toBe(FounderDecisionStatus.PROPOSED);

  });


  it("allows valid lifecycle transition", () => {

    const factory = new FounderDecisionFactory();

    const lifecycle =
      new FounderDecisionLifecycle();


    let decision = factory.create(
      "Advance command binding",
      {},
      "Decision continuity",
    );


    decision = lifecycle.transition(
      decision,
      FounderDecisionStatus.EVALUATED,
    );


    decision = lifecycle.transition(
      decision,
      FounderDecisionStatus.APPROVED,
    );


    expect(decision.status)
      .toBe(FounderDecisionStatus.APPROVED);

  });


  it("rejects invalid lifecycle transition", () => {

    const factory = new FounderDecisionFactory();

    const lifecycle =
      new FounderDecisionLifecycle();


    const decision = factory.create(
      "Invalid transition test",
      {},
      "Validation",
    );


    expect(() =>
      lifecycle.transition(
        decision,
        FounderDecisionStatus.COMPLETED,
      ),
    ).toThrow();

  });

});