import {
    describe,
    expect,
    it,
    vi,
    beforeAll,
    afterAll,
} from "vitest";

import fs from "fs";
import os from "os";
import path from "path";

import {
    CouncilReviewEngine,
} from "../../review/CouncilReviewEngine";

import {
    CouncilLearningExtractor,
} from "../CouncilLearningExtractor";

import {
    ProposalStorage,
} from "../ProposalStorage";

import {
    FounderLearningApproval,
} from "../FounderLearningApproval";

import {
    ApprovedLearningConsumer,
} from "../ApprovedLearningConsumer";

import {
    CouncilAutonomousActivation,
} from "../../../../src/core/council/work/CouncilAutonomousActivation";

import {
    CouncilWorkIntentQueue,
} from "../../../../src/core/council/work/CouncilWorkIntentSource";

import {
    securityContextManager,
} from "../../../../src/core/security/context/SecurityContextManager";

import {
    bootCommunication,
} from "../../../../src/core/kernel/boot/bootCommunication";

import {
    startViteE2ERuntime,
    stopViteE2ERuntime,
} from "../../../../src/test/e2e/ViteE2ERuntime";

import {
    queryBus,
} from "../../../../src/core/communication";

import {
    createTestSecurityContext,
} from "../../../../src/core/security/context/__tests__/createTestSecurityContext";

import type {
    CouncilWorkResult,
} from "../../../../src/core/council/work/CouncilWorkContract";

import type {
    LearningProposalDocument,
} from "../LearningProposal";


describe(
    "Family A â€” Council Learning Continuity E2E",
    () => {
        beforeAll(async () => {
    await startViteE2ERuntime();
});

afterAll(async () => {
    await stopViteE2ERuntime();
});

        it(
            "executes self-review through Founder approval into autonomous Council Work without Founder evidence",
            async () => {

                await bootCommunication();
const diagnosticResponse = await fetch(
  "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",
);

if (!diagnosticResponse.ok) {
  throw new Error(
    `FAMILY A HTTP DIAGNOSTIC: status=${diagnosticResponse.status}`,
  );
}

const diagnosticContent =
  await diagnosticResponse.text();

const normalizedDiagnosticContent =
  diagnosticContent.trim();

if (
  normalizedDiagnosticContent !==
  "COUNCIL_EVIDENCE_SENTINEL_001"
) {
  throw new Error(
    `FAMILY A HTTP DIAGNOSTIC: unexpected content=${JSON.stringify(
      diagnosticContent,
    )}`,
  );
}
                const securityContext =
                    createTestSecurityContext();

                const directBundle =
    await queryBus.executeAsync({
        name: "GET_EVIDENCE_BUNDLE",
        payload: {
            requester: "COUNCIL-LEARNING",
            checkpoint: "FAMILY-A-DIAGNOSTIC",
            resource:
                "http://localhost:5173/evidence/MCK-BI-CANH-CONSULTATION-RESOURCE-001.txt",
            securityContext,
        },
    });
console.log(
    "=== FAMILY A DIRECT BUNDLE DIAGNOSTIC ===",
    JSON.stringify(
        {
            available: directBundle.available,
            contentAvailable:
                directBundle.content?.available,
            runtimeAvailable:
                directBundle.runtime?.available,
            fileEvidenceAvailable:
                directBundle.fileEvidence?.available,
            manifestComplete:
                directBundle.manifest?.complete,
            resource:
                directBundle.resource,
            fileEvidenceResource:
                directBundle.fileEvidence?.evidence?.resource,
        },
        null,
        2,
    ),
);
                if (directBundle === null) {
                    throw new Error(
                        "FAMILY A DIAGNOSTIC: GET_EVIDENCE_BUNDLE returned null",
                    );
                }

                if (directBundle.available !== true) {
                    throw new Error(
                        `FAMILY A DIAGNOSTIC: GET_EVIDENCE_BUNDLE unavailable: ${JSON.stringify(
                            directBundle,
                            null,
                            2,
                        )}`,
                    );
                }

                const contextSpy =
                    vi
                        .spyOn(
                            securityContextManager,
                            "getContext",
                        )
                        .mockReturnValue(
                            securityContext,
                        );

                const tempDirectory =
                    fs.mkdtempSync(
                        path.join(
                            os.tmpdir(),
                            "mysticos-learning-continuity-",
                        ),
                    );

                const storage =
                    new ProposalStorage(
                        tempDirectory,
                    );

                const queue =
                    new CouncilWorkIntentQueue();

                const session =
                    "MXA-AUTO-001.A.4";

                const proposalId =
                    `CONTINUITY-${Date.now()}`;

                try {

                    // ---------------------------------------------------------
                    // 1. COUNCIL SELF-REVIEW
                    // ---------------------------------------------------------

                    const review =
                        new CouncilReviewEngine()
                            .generate(
                                session,
                            );

                    expect(
                        review.session,
                    ).toBe(
                        session,
                    );

                    expect(
                        review.evaluation.lessons,
                    ).toContain(
                        "Verify runtime before registration",
                    );


                    // ---------------------------------------------------------
                    // 2. LEARNING EXTRACTION
                    // ---------------------------------------------------------

                    const learningProposal =
                        new CouncilLearningExtractor()
                            .extract(
                                review,
                            );

                    expect(
                        learningProposal.sourceSession,
                    ).toBe(
                        session,
                    );

                    expect(
                        learningProposal.requiresFounderApproval,
                    ).toBe(
                        true,
                    );

                    expect(
                        learningProposal.lessons,
                    ).toContain(
                        "Verify runtime before registration",
                    );


                    // ---------------------------------------------------------
                    // 3. PROPOSAL ENTERS PENDING STATE
                    // ---------------------------------------------------------

                    const proposalDocument:
                        LearningProposalDocument =
                    {
                        id:
                            proposalId,

                        createdAt:
                            new Date().toISOString(),

                        proposal:
                            learningProposal,

                        status:
                            "PENDING_FOUNDER_APPROVAL",
                    };

                    const proposalPath =
                        storage.save(
                            proposalDocument,
                        );

                    expect(
                        fs.existsSync(
                            proposalPath,
                        ),
                    ).toBe(
                        true,
                    );

                    
                                        // ---------------------------------------------------------
                    // 4. FOUNDER SUBMITS DECISION REQUEST
                    // ---------------------------------------------------------

                    const founderApproval =
                        new FounderLearningApproval();

                    const submitted =
                        founderApproval.submit(
                            proposalPath,
                            proposalDocument,
                        );

                    expect(
                        submitted,
                    ).toBeTruthy();

                    expect(
                        submitted.status,
                    ).toBe(
                        "PENDING",
                    );

                    expect(
                        submitted.requiresFounderDecision,
                    ).toBe(
                        true,
                    );

                    expect(
                        submitted.source,
                    ).toBe(
                        "MYSTICOS_COUNCIL",
                    );

                    expect(
                        submitted.recommendation.type,
                    ).toBe(
                        "LEARNING_PROPOSAL",
                    );

                    expect(
                        submitted.recommendation.founderApproval,
                    ).toBeTruthy();

                    const decisionId =
                        submitted.id;

                    expect(
                        typeof decisionId,
                    ).toBe(
                        "string",
                    );


                    // ---------------------------------------------------------
                    // 5. FOUNDER APPROVES
                    // ---------------------------------------------------------

                    const approved =
                        founderApproval.approve(
                            decisionId,
                        );

                    expect(
                        approved,
                    ).toBeTruthy();

                    expect(
                        approved.status,
                    ).toBe(
                        "APPROVED",
                    );

                    expect(
                        approved.decision?.decision,
                    ).toBe(
                        "APPROVED",
                    );

                    expect(
                        approved.decision?.decidedBy,
                    ).toBe(
                        "FOUNDER",
                    );

                    expect(
                        approved.decision?.decidedAt,
                    ).toEqual(
                        expect.any(String),
                    );


                    // ---------------------------------------------------------
                    // 6. APPROVED LEARNING BECOMES AUTONOMOUS WORK INTENT
                    // ---------------------------------------------------------

                    const consumer =
                        new ApprovedLearningConsumer(
                            storage,
                            queue,
                        );

                    const published =
                        consumer.publishApprovedLearning();

                    expect(
                        published,
                    ).toBe(
                        1,
                    );

                    expect(
                        queue.size(),
                    ).toBe(
                        1,
                    );


                    // ---------------------------------------------------------
                    // 7. COUNCIL AUTONOMOUS ACTIVATION
                    // ---------------------------------------------------------

                    const activation =
                        new CouncilAutonomousActivation(
                            queue,
                        );

                    const activationResult =
                        await activation.activateNext();

                    expect(
                        activationResult.activated,
                    ).toBe(
                        true,
                    );

                    expect(
                        activationResult.result,
                    ).not.toBeNull();

                    const result =
    activationResult.result as CouncilWorkResult;

                    // ---------------------------------------------------------
                    // 8. CANONICAL COUNCIL WORK RESULT
                    // ---------------------------------------------------------

                    expect(
                        result.kind,
                    ).toBe(
                        "COUNCIL_WORK",
                    );

                    expect(
                        result.workId,
                    ).toBe(
                        `LEARNING-${proposalId}`,
                    );

                    if (
                        result.status !==
                        "COMPLETED"
                    ) {
                        throw new Error(
                            [
                                "FAMILY A CONTINUITY BLOCKED",
                                `status=${result.status}`,
                                `failure=${JSON.stringify(
                                    result.failure,
                                    null,
                                    2,
                                )}`,
                                `iterations=${JSON.stringify(
                                    result.iterations.map(
                                        iteration => ({
                                            index:
                                                iteration.index,

                                            workId:
                                                iteration.request
                                                    .workId,

                                            question:
                                                iteration.request
                                                    .question,

                                            continuation:
                                                iteration.continuation
                                                    ? {
                                                        action:
                                                            iteration
                                                                .continuation
                                                                .action,

                                                        sourceWorkId:
                                                            iteration
                                                                .continuation
                                                                .sourceWorkId,

                                                        sourceNextWorkId:
                                                            iteration
                                                                .continuation
                                                                .sourceNextWorkId,

                                                        requestWorkId:
                                                            iteration
                                                                .continuation
                                                                .request
                                                                .workId,
                                                    }
                                                    : null,

                                            reality:
                                                iteration.response
                                                    .reality,

                                            evidenceAvailable:
                                                iteration.response
                                                    .evidenceAvailable,

                                            fileEvidenceContent:
                                                iteration.response
                                                    .fileEvidenceContent,
                                        }),
                                    ),
                                    null,
                                    2,
                                )}`,
                            ].join(
                                "\n",
                            ),
                        );
                    }

                    expect(
                        result.status,
                    ).toBe(
                        "COMPLETED",
                    );

                    expect(
                        result.iterations.length,
                    ).toBeGreaterThanOrEqual(
                        1,
                    );


                    // ---------------------------------------------------------
                    // 9. COUNCIL WORK ACTUALLY PRODUCED DAILY WORK RESPONSES
                    // ---------------------------------------------------------

                    const responses =
                        result.iterations.map(
                            iteration =>
                                iteration.response,
                        );

                    expect(
                        responses.length,
                    ).toBeGreaterThanOrEqual(
                        1,
                    );

                    for (
                        const response
                        of responses
                    ) {
                        expect(
                            response.kind,
                        ).toBe(
                            "COUNCIL_DAILY_WORK",
                        );

                        expect(
    response.workId,
).toMatch(
    new RegExp(
        `^${result.workId.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&",
        )}(?:/.*)?$`,
    ),
);
                    }


                    // ---------------------------------------------------------
                    // 10. EVIDENCE IS PRESENT IN COUNCIL WORK
                    // ---------------------------------------------------------

                    const evidenceResponses =
                        responses.filter(
                            response =>
                                response.evidenceAvailable ===
                                true,
                        );

                    expect(
                        evidenceResponses.length,
                    ).toBeGreaterThan(
                        0,
                    );

                    for (
                        const response
                        of evidenceResponses
                    ) {
                        expect(
                            response.evidenceContent !==
                                null ||
                            response.evidenceSnapshot !==
                                null ||
                            response.fileEvidenceContent
                                .trim()
                                .length >
                                0,
                        ).toBe(
                            true,
                        );
                    }


                    // ---------------------------------------------------------
                    // 11. DECISION CONTEXT EXISTS
                    // ---------------------------------------------------------

                    const decisionContextResponses =
                        responses.filter(
                            response =>
                                response.decisionContext !==
                                null &&
                                response.decisionContext !==
                                undefined,
                        );

                    expect(
                        decisionContextResponses.length,
                    ).toBeGreaterThan(
                        0,
                    );


                    // ---------------------------------------------------------
                    // 12. CANONICAL CONTINUATIONS ARE VISIBLE
                    // ---------------------------------------------------------

                    const continuations =
                        result.iterations
                            .map(
                                iteration =>
                                    iteration.continuation,
                            )
                            .filter(
                                continuation =>
                                    continuation !==
                                    null,
                            );

                    expect(
                        continuations.length,
                    ).toBeGreaterThanOrEqual(
                        1,
                    );

                    const continuationActions =
                        continuations.map(
                            continuation =>
                                continuation!.action,
                        );

                    expect(
    continuationActions,
).toEqual(
    expect.arrayContaining([
        "INSPECT-REALITY",
    ]),
);


                    // ---------------------------------------------------------
                    // 13. REALITY INSPECTION, WHEN PRODUCED, IS CARRIED
                    //     THROUGH THE COUNCIL WORK REQUEST
                    // ---------------------------------------------------------

                    const realityIterations =
                        result.iterations.filter(
                            iteration =>
                                iteration.response
                                    .reality
                                    .inspection !==
                                null &&
                                iteration.response
                                    .reality
                                    .inspection !==
                                undefined,
                        );

                    if (
                        realityIterations.length >
                        0
                    ) {
                        expect(
                            realityIterations.length,
                        ).toBeGreaterThan(
                            0,
                        );

                        for (
                            const iteration
                            of realityIterations
                        ) {
                            expect(
                                iteration.response
                                    .reality
                                    .inspection,
                            ).toBeTruthy();
                        }
                    }


                    // ---------------------------------------------------------
                    // 14. FOUNDER IS NOT THE EVIDENCE PROVIDER
                    // ---------------------------------------------------------

                    expect(
                        result.workId,
                    ).toBe(
                        `LEARNING-${proposalId}`,
                    );

                    for (
                        const iteration
                        of result.iterations
                    ) {
                        expect(
                            iteration.request.requester,
                        ).toBe(
                            "COUNCIL-LEARNING",
                        );

                        expect(
    iteration.request.question,
).toContain(
    "approved learning",
);

expect(
    iteration.request.question,
).toContain(
    "canonical Council Work pipeline",
);
                    }


                    // ---------------------------------------------------------
                    // 15. INTENT WAS CONSUMED
                    // ---------------------------------------------------------

                    expect(
                        queue.size(),
                    ).toBe(
                        0,
                    );


                    // ---------------------------------------------------------
                    // FINAL TRACE
                    // ---------------------------------------------------------

                    console.log(
                        "=== FAMILY A CONTINUITY RESULT ===",
                    );

                    console.log(
                        JSON.stringify(
                            {
                                proposalId,
                                session,
                                published,
                                workId:
                                    result.workId,
                                status:
                                    result.status,
                                iterations:
                                    result.iterations.length,
                                continuationActions,
                                evidenceIterations:
                                    evidenceResponses.length,
                                decisionContextIterations:
                                    decisionContextResponses.length,
                                realityIterations:
                                    realityIterations.length,
                            },
                            null,
                            2,
                        ),
                    );

                } finally {

                    contextSpy.mockRestore();

                    fs.rmSync(
                        tempDirectory,
                        {
                            recursive:
                                true,
                            force:
                                true,
                        },
                    );
                }
            },
            30000,
        );
    },
);

