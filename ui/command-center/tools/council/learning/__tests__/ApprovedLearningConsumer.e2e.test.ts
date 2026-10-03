import {
    describe,
    expect,
    it,
    vi,
} from "vitest";

import fs from "fs";
import os from "os";
import path from "path";

import {
    ApprovedLearningConsumer,
} from "../ApprovedLearningConsumer";

import {
    ProposalStorage,
} from "../ProposalStorage";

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
    NodeCouncilBicanhEvidenceFileProvider,
} from "../../../../src/core/bicanh/evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";

import {
    createTestSecurityContext,
} from "../../../../src/core/security/context/__tests__/createTestSecurityContext";

import type {
    CouncilWorkResult,
} from "../../../../src/core/council/work/CouncilWorkContract";

describe(
    "Family A.1 â€” Approved Learning E2E",
    () => {
        it(
            "executes Founder-approved learning through the canonical Council Work pipeline without Founder evidence",
            async () => {
                await bootCommunication(
                    new NodeCouncilBicanhEvidenceFileProvider(),
                );

                const securityContext =
                    createTestSecurityContext();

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
                            "mysticos-family-a1-",
                        ),
                    );

                const storage =
                    new ProposalStorage(
                        tempDirectory,
                    );

                const queue =
                    new CouncilWorkIntentQueue();

                const approvedId =
                    "TEST-FAMILY-A1-" +
                    Date.now();

                try {
                    storage.save({
                        id:
                            approvedId,

                        createdAt:
                            new Date().toISOString(),

                        proposal: {
                            sourceSession:
                                "TEST-FAMILY-A1",

                            lessons: [
                                "Verify runtime before registration",
                            ],

                            improvementAreas: [
                                "Strengthen self-learning loop",
                            ],

                            recommendations: [
                                "Continue operational verification",
                            ],

                            requiresFounderApproval:
                                true,
                        },

                        status:
                            "APPROVED",

                        decision: {
                            decision:
                                "APPROVED",

                            decidedBy:
                                "FOUNDER",

                            decidedAt:
                                new Date().toISOString(),
                        },
                    });

                    const consumer =
                        new ApprovedLearningConsumer(
                            storage,
                            queue,
                        );

                    const published =
                        consumer.publishApprovedLearning();

                    expect(
                        published,
                    ).toBe(1);

                    expect(
                        queue.size(),
                    ).toBe(1);

                    const activation =
                        new CouncilAutonomousActivation(
                            queue,
                        );

                    const activationResult =
                        await activation.activateNext();

                    expect(
                        activationResult.activated,
                    ).toBe(true);

                    expect(
                        activationResult.result,
                    ).not.toBeNull();

                    const result =
                        activationResult.result as CouncilWorkResult;

                    expect(
                        result.kind,
                    ).toBe(
                        "COUNCIL_WORK",
                    );

                    expect(
                        result.workId,
                    ).toBe(
                        `LEARNING-${approvedId}`,
                    );
console.log(
    "=== FAMILY A.1 RESULT ===",
    JSON.stringify(
        result,
        null,
        2,
    ),
);
                    expect(
                        result.status,
                    ).toBe(
                        "COMPLETED",
                    );

                    expect(
                        result.iterations.length,
                    ).toBeGreaterThanOrEqual(1);

                    expect(
                        queue.size(),
                    ).toBe(0);
                } finally {
                    contextSpy.mockRestore();

                    fs.rmSync(
                        tempDirectory,
                        {
                            recursive: true,
                            force: true,
                        },
                    );
                }
            },
        );
    },
);

