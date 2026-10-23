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

describe(
  "MCK-BI-CANH-CONSULTATION-016.5 — Knowledge Decision Context production boundary",
  () => {
    beforeEach(async () => {
      await bootCommunication();
    });

    it(
      "denies missing request-scoped SecurityContext",
      () => {
        expect(() =>
          queryBus.execute({
            name:
              "GET_BICANH_KNOWLEDGE_DECISION_CONTEXT",
            payload: {
              requester:
                "COUNCIL-KNOWLEDGE-CONTEXT-TEST",
              query:
                "What knowledge is currently available to Council?",
            },
          }),
        ).toThrow(
          "GET_BICANH_KNOWLEDGE_DECISION_CONTEXT requires request-scoped SecurityContext",
        );
      },
    );

    it(
      "returns governed denial when KNOWLEDGE_READ is not granted",
      () => {
        const securityContext =
          createTestSecurityContext();

        const result =
          queryBus.execute<{
            context: {
              found: boolean;
              nodes: readonly unknown[];
              relations: readonly unknown[];
              decisionReady: false;
              security: {
                allowed: boolean;
              };
            };
          }>({
            name:
              "GET_BICANH_KNOWLEDGE_DECISION_CONTEXT",
            payload: {
              requester:
                "COUNCIL-KNOWLEDGE-CONTEXT-TEST",
              query:
                "What knowledge is currently available to Council?",
              securityContext,
            },
          });

        expect(result).not.toBeNull();
        expect(result).toMatchObject({
          context: {
            found: false,
            nodes: [],
            relations: [],
            decisionReady: false,
            security: {
              allowed: false,
            },
          },
        });
      },
    );

    it(
      "reaches the governed knowledge graph and projects a non-decision context",
      () => {
        const securityContext =
          createTestSecurityContext({
            authorization: {
              capabilities: [
                "EVIDENCE_READ",
                "KNOWLEDGE_READ",
              ],
            },
          });

        const result =
          queryBus.execute<{
            context: {
              kind: string;
              requester: string;
              query: string;
              found: boolean;
              nodes: readonly unknown[];
              relations: readonly unknown[];
              decisionReady: false;
              security: {
                allowed: boolean;
              };
            };
          }>({
            name:
              "GET_BICANH_KNOWLEDGE_DECISION_CONTEXT",
            payload: {
              requester:
                "COUNCIL-KNOWLEDGE-CONTEXT-TEST",
              query:
                "What knowledge is currently available to Council?",
              securityContext,
            },
          });

        expect(result).not.toBeNull();
        expect(result).toMatchObject({
          context: {
            kind:
              "COUNCIL_KNOWLEDGE_GRAPH_DECISION_CONTEXT",
            requester:
              "COUNCIL-KNOWLEDGE-CONTEXT-TEST",
            query:
              "What knowledge is currently available to Council?",
            found: false,
            nodes: [],
            relations: [],
            decisionReady: false,
            security: {
              allowed: true,
            },
          },
        });
      },
    );
  },
);
