import {
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

import {
  queryBus,
} from "../../../communication";

import {
  bootCommunication,
} from "../bootCommunication";

import {
  createTestSecurityContext,
} from "../../../security/context/__tests__/createTestSecurityContext";

import type {
  CouncilWorkResult,
} from "../../../council/work/CouncilWorkContract";

describe(
  "MCK-SECURITY-FOUNDATION-001.18 — GET_BICANH_COUNCIL_WORK security boundary",
  () => {
    beforeEach(async () => {
      await bootCommunication();
    });

    it(
      "denies missing request-scoped SecurityContext before Council Work execution",
      async () => {
        await expect(
          queryBus.executeAsync<CouncilWorkResult>({
            name:
              "GET_BICANH_COUNCIL_WORK",

            payload: {
              requester:
                "COUNCIL-SECURITY-TEST",

              workId:
                "MCK-SECURITY-FOUNDATION-001.18",

              objective:
                "Verify default-deny at the Council Work communication boundary.",

              question:
                "Can Council Work execute without a request-scoped SecurityContext?",

              checkpoint:
                "MCK-SECURITY-FOUNDATION-001.18",
            },
          }),
        ).rejects.toThrow(
          "GET_BICANH_COUNCIL_WORK requires request-scoped SecurityContext",
        );
      },
    );

    it(
      "denies revoked request-scoped SecurityContext before Council Work execution",
      async () => {
        const revokedContext =
          createTestSecurityContext({
            status:
              "REVOKED",
          });

        const result =
          await queryBus.executeAsync<CouncilWorkResult>({
            name:
              "GET_BICANH_COUNCIL_WORK",

            payload: {
              requester:
                "COUNCIL-SECURITY-TEST",

              workId:
                "MCK-SECURITY-FOUNDATION-001.18",

              objective:
                "Verify revoked SecurityContext cannot execute Council Work.",

              question:
                "Can Council Work execute with a revoked SecurityContext?",

              checkpoint:
                "MCK-SECURITY-FOUNDATION-001.18",

              securityContext:
                revokedContext,
            },
          });

        expect(
          result,
        ).toBeDefined();

        expect(
          result,
        ).not.toBeNull();

        expect(
          result.status,
        ).toBe(
          "BLOCKED",
        );

        expect(
          result.failure,
        ).toBeDefined();

        expect(
          result.failure?.code,
        ).toBe(
          "DAILY_WORK_FAILED",
        );

        expect(
          result.failure?.message,
        ).toMatch(
          /security context is revoked/i,
        );
      },
    );

    it(
      "accepts valid request-scoped SecurityContext and reaches Council Work",
      async () => {
        const securityContext =
          createTestSecurityContext();

        const result =
          await queryBus.executeAsync<CouncilWorkResult>({
            name:
              "GET_BICANH_COUNCIL_WORK",

            payload: {
              requester:
                "COUNCIL-SECURITY-TEST",

              workId:
                "MCK-SECURITY-FOUNDATION-001.18",

              objective:
                "Verify valid request-scoped SecurityContext reaches Council Work.",

              question:
                "Can Council Work execute through the production path with a valid SecurityContext?",

              checkpoint:
                "MCK-SECURITY-FOUNDATION-001.18",

              securityContext,
            },
          });

        expect(
          result,
        ).toBeDefined();

        expect(
          result,
        ).not.toBeNull();

        expect(
          result.kind,
        ).toBe(
          "COUNCIL_WORK",
        );
      },
    );
  },
);