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
  CouncilDecisionContextWorkingMemoryRuntime,
} from "../../../bicanh/consultation/memory/CouncilDecisionContextWorkingMemoryRuntime";


describe(
  "MCK-SECURITY-FOUNDATION-001.18 — decision context working memory recall security boundary",
  () => {

    beforeEach(async () => {
      await bootCommunication();
    });


    it(
      "denies missing request-scoped SecurityContext before working-memory recall",
      () => {

        const recallSpy =
          vi.spyOn(
            CouncilDecisionContextWorkingMemoryRuntime.prototype,
            "recall",
          );


        expect(() =>
          queryBus.execute({
            name:
              "GET_BICANH_EVIDENCE_DECISION_CONTEXT_WORKING_MEMORY_RECALL",

            payload: {
              checkpoint:
                "LIVE",
            },
          }),
        ).toThrow(
          "GET_BICANH_EVIDENCE_DECISION_CONTEXT_WORKING_MEMORY_RECALL requires request-scoped SecurityContext",
        );


        expect(
          recallSpy,
        ).not.toHaveBeenCalled();


        recallSpy.mockRestore();

      },
    );


    it(
      "denies revoked request-scoped SecurityContext before working-memory recall",
      () => {

        const recallSpy =
          vi.spyOn(
            CouncilDecisionContextWorkingMemoryRuntime.prototype,
            "recall",
          );


        const revokedContext =
          createTestSecurityContext({
            status:
              "REVOKED",
          });


        expect(() =>
          queryBus.execute({
            name:
              "GET_BICANH_EVIDENCE_DECISION_CONTEXT_WORKING_MEMORY_RECALL",

            payload: {
              checkpoint:
                "LIVE",

              securityContext:
                revokedContext,
            },
          }),
        ).toThrow();


        expect(
          recallSpy,
        ).not.toHaveBeenCalled();


        recallSpy.mockRestore();

      },
    );


    it(
      "accepts valid request-scoped SecurityContext and reaches working-memory recall",
      () => {

        const recallSpy =
          vi.spyOn(
            CouncilDecisionContextWorkingMemoryRuntime.prototype,
            "recall",
          );


        const securityContext =
  createTestSecurityContext({
    authorization: {
      capabilities: [
        "EVIDENCE_READ",
        "MEMORY_READ",
      ],
    },
  });


        const result =
          queryBus.execute({
            name:
              "GET_BICANH_EVIDENCE_DECISION_CONTEXT_WORKING_MEMORY_RECALL",

            payload: {
              checkpoint:
                "LIVE",

              securityContext:
                securityContext,
            },
          });


        expect(
          result,
        ).toBeDefined();


        expect(
          recallSpy,
        ).toHaveBeenCalledTimes(1);


        expect(
          recallSpy,
        ).toHaveBeenCalledWith(
          "LIVE",
        );


        recallSpy.mockRestore();

      },
    );

  },
);