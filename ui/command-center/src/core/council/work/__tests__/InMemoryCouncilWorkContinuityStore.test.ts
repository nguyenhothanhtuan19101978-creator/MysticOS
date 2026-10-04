import {
  describe,
  expect,
  it,
} from "vitest";

import {
  InMemoryCouncilWorkContinuityStore,
} from "../InMemoryCouncilWorkContinuityStore";

import type {
  CouncilWorkContinuityRecord,
} from "../CouncilWorkContinuityContract";

import {
  createTestSecurityContext,
} from "../../../security/context/__tests__/createTestSecurityContext";

describe(
  "InMemoryCouncilWorkContinuityStore",
  () => {
    it(
      "saves and loads continuity records by workId",
      async () => {
        const store =
          new InMemoryCouncilWorkContinuityStore();

        const record:
          CouncilWorkContinuityRecord = {
            workId:
              "WORK-CONTINUITY-001",

            request: {
              requester:
                "COUNCIL",

              workId:
                "WORK-CONTINUITY-001",

              objective:
                "Resume Council work.",

              question:
                "Can Council work resume?",

              checkpoint:
                "CHECKPOINT-001",

              resource:
                "test-resource",

              securityContext:
                createTestSecurityContext(),

            },

            updatedAt:
              "2026-10-04T00:00:00.000Z",
          };

        await store.save(record);

        await expect(
          store.load(
            record.workId,
          ),
        ).resolves.toEqual(
          record,
        );
      },
    );

    it(
      "returns null when no continuity record exists",
      async () => {
        const store =
          new InMemoryCouncilWorkContinuityStore();

        await expect(
          store.load(
            "MISSING-WORK",
          ),
        ).resolves.toBeNull();
      },
    );

    it(
      "loads the most recently saved active continuity record",
      async () => {
        const store =
          new InMemoryCouncilWorkContinuityStore();

        const first:
          CouncilWorkContinuityRecord = {
            workId:
              "WORK-CONTINUITY-003",

            request: {
              requester:
                "COUNCIL",

              workId:
                "WORK-CONTINUITY-003",

              objective:
                "Resume first work.",

              question:
                "Can first work resume?",

              checkpoint:
                "CHECKPOINT-003",

              securityContext:
                createTestSecurityContext(),

            },

            updatedAt:
              "2026-10-04T00:00:00.000Z",
          };

        const second:
          CouncilWorkContinuityRecord = {
            workId:
              "WORK-CONTINUITY-004",

            request: {
              requester:
                "COUNCIL",

              workId:
                "WORK-CONTINUITY-004",

              objective:
                "Resume second work.",

              question:
                "Can second work resume?",

              checkpoint:
                "CHECKPOINT-004",

              securityContext:
                createTestSecurityContext(),

            },

            updatedAt:
              "2026-10-04T00:01:00.000Z",
          };

        await store.save(first);
        await store.save(second);

        await expect(
          store.loadActive(),
        ).resolves.toEqual(
          second,
        );
      },
    );

    it(
      "returns null from loadActive when no continuity record exists",
      async () => {
        const store =
          new InMemoryCouncilWorkContinuityStore();

        await expect(
          store.loadActive(),
        ).resolves.toBeNull();
      },
    );

    it(
      "clears a continuity record",
      async () => {
        const store =
          new InMemoryCouncilWorkContinuityStore();

        const record:
          CouncilWorkContinuityRecord = {
            workId:
              "WORK-CONTINUITY-002",

            request: {
              requester:
                "COUNCIL",

              workId:
                "WORK-CONTINUITY-002",

              objective:
                "Resume Council work.",

              question:
                "Can Council work resume?",

              checkpoint:
                "CHECKPOINT-002",

              securityContext:
                createTestSecurityContext(),

            },

            updatedAt:
              "2026-10-04T00:00:00.000Z",
          };

        await store.save(record);

        await store.clear(
          record.workId,
        );

        await expect(
          store.load(
            record.workId,
          ),
        ).resolves.toBeNull();
      },
    );
  },
);
