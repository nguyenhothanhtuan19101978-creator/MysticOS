import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
} from "vitest";

import {
  startViteE2ERuntime,
  stopViteE2ERuntime,
} from "../../../../test/e2e/ViteE2ERuntime";

import {
  councilWorkContinuationExecutor,
} from "../CouncilWorkContinuationExecutor";

import type {
  CouncilWorkContinuation,
} from "../CouncilWorkContract";

import {
  createTestSecurityContext,
} from "../../../security/context/__tests__/createTestSecurityContext";

import {
  bootCommunication,
} from "../../../kernel/boot/bootCommunication";

import {
  NodeCouncilBicanhCodeEvidenceProvider,
} from "../../../bicanh/evidence/retrieval/NodeCouncilBicanhCodeEvidenceProvider";

describe(
  "CouncilWorkContinuationExecutor",
  () => {

    beforeAll(async () => {
      await startViteE2ERuntime();
    });

    afterAll(async () => {
      await stopViteE2ERuntime();
    });

    it(
      "executes INSPECT-REALITY through the consultation boundary",
      async () => {

        const continuation:
          CouncilWorkContinuation = {

          sourceWorkId:
            "MCK-BI-CANH-COUNCIL-WORK-001",

          sourceNextWorkId:
            "MCK-BI-CANH-CONSULTATION-014.5:INSPECT-REALITY",

          action:
            "INSPECT-REALITY",

          request: {
            securityContext:
              createTestSecurityContext(),

            requester:
              "COUNCIL",

            workId:
              "MCK-BI-CANH-COUNCIL-WORK-001/inspect-reality",

            objective:
              "Inspect the incomplete Reality state identified by Council Work.",

            question:
              "Inspect the incomplete Reality state identified by Council Work for the Council question.",

            checkpoint:
              "MCK-BI-CANH-CONSULTATION-014.5",
          },
        };

        const result =
          await councilWorkContinuationExecutor.execute(
            continuation,
          );

        expect(
          result.action,
        ).toBe(
          "INSPECT-REALITY",
        );

        console.log(
          "=== INSPECT REALITY EXECUTION RESULT ===",
          JSON.stringify(
            {
              executed: result.executed,
              action: result.action,
              realityInspection: result.realityInspection,
              realityInspectionReport:
                result.realityInspectionReport,
            },
            null,
            2,
          ),
        );

        expect(
          result.executed,
        ).toBe(
          true,
        );

        expect(
          result.realityInspection,
        ).not.toBeNull();

        expect(
          result.realityInspection
            ?.capability,
        ).toBe(
          "INSPECT-REALITY",
        );

        expect(
          result.realityInspection
            ?.available,
        ).toBe(
          true,
        );

        expect(
          result.realityInspection
            ?.report,
        ).not.toBeNull();

      },
      30000,
    );

    it(
      "executes ACQUIRE-EVIDENCE and carries autonomous code evidence into decision context",
      async () => {

        await bootCommunication(
          undefined,
          new NodeCouncilBicanhCodeEvidenceProvider(),
        );

        const continuation:
          CouncilWorkContinuation = {

          sourceWorkId:
            "MCK-BI-CANH-COUNCIL-WORK-CODE-DISCOVERY",

          sourceNextWorkId:
            "MCK-BI-CANH-CONSULTATION-CODE-DISCOVERY:ACQUIRE-EVIDENCE",

          action:
            "ACQUIRE-EVIDENCE",

          request: {
            securityContext:
              createTestSecurityContext(),

            requester:
              "COUNCIL",

            workId:
              "MCK-BI-CANH-COUNCIL-WORK-CODE-DISCOVERY",

            objective:
              "Find the implementation of the Council evidence request invocation.",

            question:
              "Find CouncilEvidenceRequestInvocation implementation",

            checkpoint:
              "CODE-DISCOVERY",

            resource:
              "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",
          },
        };

        const result =
          await councilWorkContinuationExecutor.execute(
            continuation,
          );

        expect(
          result.action,
        ).toBe(
          "ACQUIRE-EVIDENCE",
        );

        expect(
          result.executed,
        ).toBe(
          true,
        );

        expect(
          result.evidenceWork,
        ).not.toBeNull();

        const evidenceWork =
          result.evidenceWork as {
            decisionContext?: {
              codeEvidence?: {
                available?: boolean;

                results?: Array<{
                  path: string;
                  content: string;
                }>;
              };
            };
          };

        expect(
          evidenceWork
            .decisionContext
            ?.codeEvidence
            ?.available,
        ).toBe(
          true,
        );

        expect(
          evidenceWork
            .decisionContext
            ?.codeEvidence
            ?.results
            ?.some(
              evidence =>
                evidence.path.includes(
                  "CouncilEvidenceRequestInvocation.ts",
                ),
            ),
        ).toBe(
          true,
        );

        expect(
          evidenceWork
            .decisionContext
            ?.codeEvidence
            ?.results
            ?.some(
              evidence =>
                evidence.path.endsWith(
                  "src/core/bicanh/consultation/evidence/CouncilEvidenceRequestInvocation.ts",
                ) &&
                evidence.content.includes(
                  "CouncilAutonomousEvidenceSupply",
                ),
            ),
        ).toBe(
          true,
        );

      },
    );

  },
);
