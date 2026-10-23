import { describe, expect, it } from "vitest";

import type {
  CouncilWorkContinuityRecord,
} from "../CouncilWorkContinuityContract";
import { JsonCouncilWorkContinuitySerializer } from "../JsonCouncilWorkContinuitySerializer";

function createRecord(): CouncilWorkContinuityRecord {
  return {
    workId: "COUNCIL-CONTINUITY-001",
    request: {
      requester: "council.continuity.test",
      workId: "COUNCIL-CONTINUITY-001",
      objective: "Verify durable Council work continuity",
      question: "Can the next Council Daily Work request survive restart?",
      checkpoint: "A.2-CONTINUITY",
      resource: "test-resource",
      realityInspection: null,
    },
    updatedAt: new Date().toISOString(),
  };
}

describe("JsonCouncilWorkContinuitySerializer", () => {
  it("round-trips a sanitized continuity record", () => {
    const serializer = new JsonCouncilWorkContinuitySerializer();
    const record = createRecord();

    const serialized = serializer.serialize(record);
    const restored = serializer.deserialize(serialized);

    expect(restored).toEqual(record);
    expect(serialized).not.toContain("securityContext");
  });

  it("rejects malformed JSON", () => {
    const serializer = new JsonCouncilWorkContinuitySerializer();

    expect(() => serializer.deserialize("{ malformed")).toThrow(
      "COUNCIL_WORK_CONTINUITY_MALFORMED_JSON",
    );
  });

  it("rejects a persisted record that contains SecurityContext", () => {
    const serializer = new JsonCouncilWorkContinuitySerializer();
    const record = createRecord();
    const unsafe = {
      ...record,
      request: {
        ...record.request,
        securityContext: {
          status: "VALID",
          authentication: { status: "AUTHENTICATED" },
          session: { status: "ACTIVE" },
        },
        realityInspection: {
          status: "PASS",
          observations: [{ visibleText: "Private observed page text" }],
        },
      },
    };

    expect(() =>
      serializer.serialize(unsafe as unknown as CouncilWorkContinuityRecord),
    ).toThrow("COUNCIL_WORK_CONTINUITY_INVALID_RECORD");

    expect(() =>
      serializer.deserialize(JSON.stringify(unsafe)),
    ).toThrow("COUNCIL_WORK_CONTINUITY_INCOMPATIBLE_RECORD");
  });
});
