import { describe, expect, it } from "vitest";
import {
    CouncilWorkIntentQueue,
  councilWorkIntentToRequest,
  type CouncilWorkIntent,
  type CouncilWorkIntentSource,
} from "./CouncilWorkIntentSource";
import { createTestSecurityContext } from "../../security/context/__tests__/createTestSecurityContext";

describe("CouncilWorkIntentSource", () => {
  it("converts a production work intent into a CouncilWorkRequest", () => {
    const intent: CouncilWorkIntent = {
      intentId: "intent-production-001",
      requester: "PRODUCTION_INTENT_SOURCE",
      objective: "Assess the current civilization state",
      question: "What evidence is required to determine the current state?",
      checkpoint: "PRODUCTION-INTENT-001",
    };

    const securityContext = createTestSecurityContext();

    const request = councilWorkIntentToRequest(
      intent,
      securityContext,
    );

    expect(request).toEqual({
      requester: intent.requester,
      workId: intent.intentId,
      objective: intent.objective,
      question: intent.question,
      checkpoint: intent.checkpoint,
      resource: undefined,
      securityContext,
    });
  });

  it("allows the source to provide the next autonomous intent", async () => {
    const intent: CouncilWorkIntent = {
      intentId: "intent-production-002",
      requester: "PRODUCTION_INTENT_SOURCE",
      objective: "Inspect current reality",
      question: "What authoritative evidence is currently available?",
      checkpoint: "PRODUCTION-INTENT-002",
    };

    const source: CouncilWorkIntentSource = {
      async getNextIntent() {
        return intent;
      },
    };

    await expect(source.getNextIntent()).resolves.toEqual(intent);
  });

  it("allows the source to report that there is no work", async () => {
    const source: CouncilWorkIntentSource = {
      async getNextIntent() {
        return null;
      },
    };

    await expect(source.getNextIntent()).resolves.toBeNull();
  });
});
it("allows the same work identity to be requeued after it is no longer pending", async () => {
  const source = new CouncilWorkIntentQueue();
  const intent: CouncilWorkIntent = {
    intentId: "checkpoint-resume-001",
    requester: "COUNCIL-CHECKPOINT-RECOVERY",
    objective: "Resume an interrupted Council work item",
    question: "Can the pending checkpoint be retried safely?",
    checkpoint: "CHECKPOINT-RESUME-001",
  };

  expect(source.publish(intent)).toBe(true);
  expect(source.publish(intent)).toBe(false);
  await expect(source.getNextIntent()).resolves.toEqual(intent);

  expect(source.publish(intent)).toBe(true);
  expect(source.size()).toBe(1);
});

it("consumes only intents explicitly published by a producer", async () => {
  const source = new CouncilWorkIntentQueue();

  expect(await source.getNextIntent()).toBeNull();

  const intent: CouncilWorkIntent = {
    intentId: "production-intent-001",
    requester: "FOUNDER_OPERATION",
    objective: "Inspect current operational reality",
    question: "What authoritative evidence is required?",
    checkpoint: "OPERATIONAL-REALITY-001",
  };

  source.publish(intent);

  expect(source.size()).toBe(1);
  await expect(source.getNextIntent()).resolves.toEqual(intent);
  expect(source.size()).toBe(0);
  await expect(source.getNextIntent()).resolves.toBeNull();
});