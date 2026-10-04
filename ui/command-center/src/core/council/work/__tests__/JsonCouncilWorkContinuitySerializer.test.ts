import { describe, expect, it } from "vitest";

import type {
  CouncilDailyWorkRequest,
} from "../../../bicanh/consultation/daily/CouncilDailyWorkContract";

import type {
  CouncilWorkContinuityRecord,
} from "../CouncilWorkContinuityContract";

import {
  JsonCouncilWorkContinuitySerializer,
} from "../JsonCouncilWorkContinuitySerializer";

import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";


function createSecurityContext(): SecurityContext {
  const now = Date.now();

  return {
    contextId: "ctx-continuity-serializer-001",

    identity: {
      id: "council.member.continuity",
      type: "COUNCIL",
      name: "Council Continuity Serializer",
      source: "TEST",
      verified: true,
      createdAt: now,
    },

    authentication: {
      status: "AUTHENTICATED",
      provider: "TEST",
      authenticatedAt: now,
    },

    session: {
      sessionId: "session-continuity-001",
      status: "ACTIVE",
      createdAt: now,
      lastActiveAt: now,
    },

    authorization: {
      capabilities: [
        "EVIDENCE_READ",
        "KNOWLEDGE_READ",
      ],
    },

    evidence: {
      verificationId: null,
      evidenceIds: [],
    },

    status: "VALID",
    createdAt: now,
    updatedAt: now,
  };
}


function createRecord(): CouncilWorkContinuityRecord {
  const request: CouncilDailyWorkRequest = {
    requester: "council.continuity.test",
    workId: "COUNCIL-CONTINUITY-001",
    objective: "Verify durable Council work continuity",
    question: "Can the next Council Daily Work request survive restart?",
    checkpoint: "A.2-CONTINUITY",
    resource: "test-resource",
    realityInspection: null,
    securityContext: createSecurityContext(),
  };

  return {
    workId: request.workId,
    request,
    updatedAt: new Date().toISOString(),
  };
}


describe(
  "JsonCouncilWorkContinuitySerializer",
  () => {

    it(
      "round-trips a valid continuity record",
      () => {
        const serializer =
          new JsonCouncilWorkContinuitySerializer();

        const record =
          createRecord();

        const serialized =
          serializer.serialize(record);

        const restored =
          serializer.deserialize(serialized);

        expect(restored).toEqual(record);
      },
    );


    it(
      "rejects malformed JSON",
      () => {
        const serializer =
          new JsonCouncilWorkContinuitySerializer();

        expect(
          () =>
            serializer.deserialize("{ malformed"),
        ).toThrow(
          "COUNCIL_WORK_CONTINUITY_MALFORMED_JSON",
        );
      },
    );


    it(
      "rejects a record missing securityContext",
      () => {
        const serializer =
          new JsonCouncilWorkContinuitySerializer();

        const record =
          createRecord();

        const invalid =
          JSON.parse(
            JSON.stringify(record),
          ) as Record<string, unknown>;

        const request =
          invalid.request as Record<string, unknown>;

        delete request.securityContext;

        expect(
          () =>
            serializer.deserialize(
              JSON.stringify(invalid),
            ),
        ).toThrow(
          "COUNCIL_WORK_CONTINUITY_INCOMPATIBLE_RECORD",
        );
      },
    );


    it(
      "preserves the request-scoped securityContext",
      () => {
        const serializer =
          new JsonCouncilWorkContinuitySerializer();

        const record =
          createRecord();

        const serialized =
          serializer.serialize(record);

        const restored =
          serializer.deserialize(serialized);

        expect(
          restored.request.securityContext,
        ).toEqual(
          record.request.securityContext,
        );

        expect(
          restored.request.securityContext.contextId,
        ).toBe(
          "ctx-continuity-serializer-001",
        );
      },
    );

  },
);
