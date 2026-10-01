import { describe, expect, it } from "vitest";

import {
    commandRegistry
} from "../CommandRegistry";

import {
    registerCommands
} from "../registerCommands";

import {
    bootCommunication
} from "../../kernel/boot/bootCommunication";

import type {
    CouncilWorkRequest,
    CouncilWorkResult
} from "../../council/work/CouncilWorkContract";

import {
    createTestSecurityContext
} from "../../security/context/__tests__/createTestSecurityContext";

import {
    NodeCouncilBicanhEvidenceFileProvider
} from "../../bicanh/evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";

describe(
    "COUNCIL_WORK command production integration",
    () => {

        it(
            "executes the real Council Work production path",
            async () => {

        document.body.innerHTML = `
          <main data-mystic-reality="true">
            <div>Reality Surface</div>
          </main>
        `;
                document.body.innerHTML = `
  <main data-mystic-reality="true">
    <div>Reality Surface</div>
  </main>
`;
                await bootCommunication(
    new NodeCouncilBicanhEvidenceFileProvider()
);
                registerCommands();

                const command =
                    commandRegistry.get(
                        "COUNCIL_WORK"
                    );

                expect(command).toBeDefined();

                const request:
                    CouncilWorkRequest = {

                    requester:
                        "COUNCIL-COMMAND-INTEGRATION-TEST",

                    workId:
                        "MCK-COUNCIL-COMMAND-001",

                    objective:
                        "Verify the real Council command reaches decision-ready Reality.",

                    question:
                        "Can the Council command autonomously acquire authoritative Bí Cảnh evidence and complete Council Work?",

                    checkpoint:
                        "MCK-COUNCIL-COMMAND-001",
                    resource:
        "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",    

                    securityContext:
                        createTestSecurityContext()

                };

                const result =
                    await command!.handler(
                        request
                    ) as CouncilWorkResult;

                console.log(
                    "=== COUNCIL_WORK RESULT START ==="
                );

                console.log(
                    JSON.stringify(result, null, 2)
                );

                console.log(
                    "=== COUNCIL_WORK RESULT END ==="
                );

                expect(result).toBeDefined();

                expect(result.kind)
                    .toBe("COUNCIL_WORK");

                expect(result.workId)
                    .toBe("MCK-COUNCIL-COMMAND-001");

                expect(result.status)
                    .toBe("COMPLETED");

                expect(result.iterations.length)
                    .toBeGreaterThanOrEqual(1);

                expect(
                    result.finalResponse.evidenceAvailable
                ).toBe(true);

                expect(
                    result.finalResponse.fileEvidenceContent
                ).toContain(
                    "COUNCIL_EVIDENCE_SENTINEL_001"
                );

                expect(
                    result.finalResponse.reality.assessment
                ).toBe("OBSERVED");

                expect(
                    result.finalResponse.decisionContext.decisionReady
                ).toBe(true);

                expect(
                    result.finalResponse.nextWork
                ).toHaveLength(0);

            }
        );

    }
);

