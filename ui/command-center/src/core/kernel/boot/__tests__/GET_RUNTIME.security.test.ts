import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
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

import {
  BrowserEvidenceRuntimeSource,
} from "../../../bicanh/evidence/runtime/BrowserEvidenceRuntimeSource";

describe(
  "MCK-SECURITY-FOUNDATION-001.18 — GET_RUNTIME security boundary",
  () => {
    beforeEach(async () => {
      await bootCommunication();
    });

    it(
      "denies missing request-scoped SecurityContext before runtime capture",
      () => {
        const captureSpy =
          vi.spyOn(
            BrowserEvidenceRuntimeSource.prototype,
            "capture",
          );

        expect(() =>
          queryBus.execute({
            name: "GET_RUNTIME",
            payload: {
              requester: "COUNCIL",
            },
          }),
        ).toThrow(
          "GET_RUNTIME requires request-scoped SecurityContext",
        );

        expect(
          captureSpy,
        ).not.toHaveBeenCalled();

        captureSpy.mockRestore();
      },
    );

    it(
      "denies revoked request-scoped SecurityContext before runtime capture",
      () => {
        const captureSpy =
          vi.spyOn(
            BrowserEvidenceRuntimeSource.prototype,
            "capture",
          );

        const revokedContext =
          createTestSecurityContext({
            status: "REVOKED",
          });

        expect(() =>
          queryBus.execute({
            name: "GET_RUNTIME",
            payload: {
              requester: "COUNCIL",
              securityContext:
                revokedContext,
            },
          }),
        ).toThrow();

        expect(
          captureSpy,
        ).not.toHaveBeenCalled();

        captureSpy.mockRestore();
      },
    );

    it(
      "accepts valid request-scoped SecurityContext and reaches runtime capture",
      () => {
        const captureSpy =
          vi.spyOn(
            BrowserEvidenceRuntimeSource.prototype,
            "capture",
          );

        const securityContext =
          createTestSecurityContext();

        const runtime =
          queryBus.execute({
            name: "GET_RUNTIME",
            payload: {
              requester: "COUNCIL",
              securityContext,
            },
          });

        expect(
          runtime,
        ).toBeDefined();

        expect(
          runtime,
        ).not.toBeNull();

        expect(
          captureSpy,
        ).toHaveBeenCalledTimes(1);

        captureSpy.mockRestore();
      },
    );
  },
);
