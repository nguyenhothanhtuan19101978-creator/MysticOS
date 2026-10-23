import {
  describe,
  expect,
  it,
} from "vitest";

import {
  queryBus,
} from "../../../../communication";

import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication.js";

import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../NodeCouncilBicanhEvidenceFileProvider.js";

import type {
  CouncilBicanhEvidenceRetrievalResponse,
} from "../CouncilBicanhEvidenceRetrievalContract.js";

import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext.js";

describe(
  "MCK-BI-CANH-EVIDENCE-RETRIEVAL-008 Council File Content Retrieval",
  () => {
    it(
      "Council can retrieve src/App.tsx through Bí Cảnh",
      async () => {
        await bootCommunication(
          new NodeCouncilBicanhEvidenceFileProvider(),
        );

        const evidence =
          await queryBus.executeAsync<
            CouncilBicanhEvidenceRetrievalResponse
          >({
            name:
              "GET_FILE_EVIDENCE",

            payload: {
              requester:
                "COUNCIL",

              resource:
                "http://localhost:5173/src/App.tsx",

              securityContext: {
                ...createTestSecurityContext(),

                authorization: {
                  capabilities: [
                    "EVIDENCE_READ",
                  ],
                },
              },
            },
          });

        expect(
          evidence,
        )
          .toBeDefined();

        expect(
          evidence,
        )
          .not
          .toBeNull();

        expect(
          evidence?.source,
        )
          .toBe(
            "BICANH",
          );

        expect(
          evidence?.capability,
        )
          .toBe(
            "GET_FILE_EVIDENCE",
          );

        expect(
          evidence?.available,
        )
          .toBe(
            true,
          );

        expect(
          evidence?.evidence,
        )
          .not
          .toBeNull();

        expect(
          evidence?.evidence?.kind,
        )
          .toBe(
            "FILE_CONTENT",
          );

        expect(
          evidence?.evidence?.resource,
        )
          .toBe(
            "http://localhost:5173/src/App.tsx",
          );

        expect(
          evidence?.evidence?.content,
        )
          .toBeTruthy();
      },
    );
  },
);