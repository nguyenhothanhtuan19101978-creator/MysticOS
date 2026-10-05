import { describe, expect, it } from "vitest";
import { FounderCouncilRuntime } from "../FounderCouncilRuntime";
import { CouncilDecisionMemoryStore } from "../../../bicanh/consultation/memory/CouncilDecisionMemoryStore";

describe("Founder Council Production Integration", () => {
  it("shares council decision memory with founder runtime", () => {

    const memory =
      new CouncilDecisionMemoryStore();

    memory.save({
  id: "mck-founder-001",

  memberId:
    "COUNCIL",

  question:
    "Activate Founder Council integration?",

  answer:
    "Approved",

  evidence:
    [],

  status:
    "ACCEPTED",

  createdAt:
    new Date().toISOString(),
});
    const founderCouncil =
      new FounderCouncilRuntime(memory);

    founderCouncil.start();

    expect(
      founderCouncil.current().all()
    ).toHaveLength(1);

    expect(
      founderCouncil.current().all()[0].answer
    ).toBe("Approved");

  });
});