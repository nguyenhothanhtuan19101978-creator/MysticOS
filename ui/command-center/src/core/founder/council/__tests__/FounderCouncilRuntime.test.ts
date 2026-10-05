import { describe, expect, it } from "vitest";

import { FounderCouncilRuntime } from "../FounderCouncilRuntime";
import { CouncilDecisionMemoryStore } from "../../../bicanh/consultation/memory/CouncilDecisionMemoryStore";

describe("Founder Council Runtime", () => {
  it("projects council decision memory into founder decision context", () => {
    const store = new CouncilDecisionMemoryStore();

    store.save({
  id:
    "decision-001",

  memberId:
    "COUNCIL",

  question:
    "Should MysticOS activate founder council?",

  answer:
    "Approved",

  evidence:
    [],

  status:
    "ACCEPTED",

  createdAt:
    new Date().toISOString(),
});

    const runtime = new FounderCouncilRuntime(store);

    const context = runtime.start();

    expect(runtime.isStarted()).toBe(true);
    expect(context.all()).toHaveLength(1);
    expect(context.all()[0].answer).toBe("Approved");
  });


  it("starts with isolated memory when no store is provided", () => {
    const runtime = new FounderCouncilRuntime();

    runtime.start();

    expect(runtime.isStarted()).toBe(true);
    expect(runtime.current().all()).toEqual([]);
  });


  it("projects live council memory into founder context", () => {
    const store = new CouncilDecisionMemoryStore();

    const runtime = new FounderCouncilRuntime(store);

    const memory = runtime.start();

    memory.save({
  id:
    "decision-002",

  memberId:
    "COUNCIL",

  question:
    "architecture",

  answer:
    "approved",

  evidence:
    [],

  status:
    "ACCEPTED",

  createdAt:
    new Date().toISOString(),
});

    const records = runtime.current().findByQuestion(
      "architecture",
    );

    expect(records.length).toBe(1);
    expect(records[0].answer).toBe("approved");
  });
});