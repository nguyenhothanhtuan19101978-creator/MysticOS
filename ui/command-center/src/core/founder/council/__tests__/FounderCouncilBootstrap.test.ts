import { describe, expect, it } from "vitest";

import { FounderCouncilBootstrap } from "../FounderCouncilBootstrap";
import { FounderCouncilRuntime } from "../FounderCouncilRuntime";
import { CouncilDecisionMemoryStore } from "../../../bicanh/consultation/memory/CouncilDecisionMemoryStore";

describe("Founder Council Bootstrap", () => {
  it("starts the supplied Founder Council runtime", () => {
    const memory = new CouncilDecisionMemoryStore();

    const runtime =
      new FounderCouncilRuntime(memory);

    const bootstrap =
      new FounderCouncilBootstrap(runtime);

    const current =
      bootstrap.start();

    expect(current).toBe(runtime);
    expect(current.isStarted()).toBe(true);
    expect(current.current()).toBe(memory);
  });


  it("creates an isolated runtime when none is supplied", () => {
    const bootstrap =
      new FounderCouncilBootstrap();

    const runtime =
      bootstrap.start();

    expect(runtime.isStarted()).toBe(true);
    expect(runtime.current().all()).toEqual([]);
  });
});