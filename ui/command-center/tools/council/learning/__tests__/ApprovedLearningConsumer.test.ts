import {
    describe,
    expect,
    it,
    beforeEach,
} from "vitest";

import fs from "fs";
import path from "path";

import {
    ApprovedLearningConsumer,
} from "../ApprovedLearningConsumer";

import {
    ProposalStorage,
} from "../ProposalStorage";

import {
    councilWorkIntentQueue,
} from "../../../../src/core/council/work/CouncilWorkIntentSource";

describe(
    "Family A.1 — Approved Learning Consumer",
    () => {
        beforeEach(async () => {
            while (
                councilWorkIntentQueue.size() > 0
            ) {
                await councilWorkIntentQueue
                    .getNextIntent();
            }
        });

        it(
            "publishes only Founder-approved learning into the canonical Council Work intent queue",
            async () => {
                const tempDirectory =
                    fs.mkdtempSync(
                        path.join(
                            process.cwd(),
                            "tmp-approved-learning-consumer-",
                        ),
                    );

                const storage =
                    new ProposalStorage(
                        tempDirectory,
                    );

                const approvedId =
                    "TEST-APPROVED-LEARNING-" +
                    Date.now();

                const approvedPath =
                    storage.save({
                        id:
                            approvedId,

                        createdAt:
                            new Date().toISOString(),

                        proposal: {
                            sourceSession:
                                "TEST-FAMILY-A.1",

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

                const pendingPath =
                    storage.save({
                        id:
                            "TEST-PENDING-LEARNING-" +
                            Date.now(),

                        createdAt:
                            new Date().toISOString(),

                        proposal: { sourceSession: "EMPTY-TEST", lessons: [], improvementAreas: [], recommendations: [], requiresFounderApproval: true },

                        status:
                            "PENDING_FOUNDER_APPROVAL",
                    });

                const consumer =
                    new ApprovedLearningConsumer(
                        storage,
                    );

                try {
                    const published =
                        consumer
                            .publishApprovedLearning();

                    expect(
                        published,
                    ).toBe(1);

                    // Re-publishing while the original intent is still pending
                    // must not enqueue a duplicate.
                    const publishedAgain =
                        consumer.publishApprovedLearning();

                    expect(publishedAgain).toBe(0);
                    expect(councilWorkIntentQueue.size()).toBe(1);

                    const intents = [];

                    while (true) {
                        const intent =
                            await councilWorkIntentQueue
                                .getNextIntent();

                        if (!intent) {
                            break;
                        }

                        intents.push(intent);
                    }

                    const approvedIntent =
                        intents.find(
                            intent =>
                                intent.intentId ===
                                `LEARNING-${approvedId}`,
                        );

                    expect(
                        approvedIntent,
                    ).toBeDefined();

                    expect(
                        approvedIntent?.requester,
                    ).toBe(
                        "COUNCIL-LEARNING",
                    );

                    expect(
                        approvedIntent?.resource,
                    ).toBeUndefined();

                    expect(
                        intents.some(
                            intent =>
                                intent.intentId.startsWith(
                                    "LEARNING-TEST-PENDING-LEARNING-",
                                ),
                        ),
                    ).toBe(false);

                    expect(
                        councilWorkIntentQueue.size(),
                    ).toBe(0);

                    // A consumed approval must not be republished on a later poll.
                    expect(
                        consumer.publishApprovedLearning(),
                    ).toBe(0);
                    expect(councilWorkIntentQueue.size()).toBe(0);
                } finally {
                    if (
                        fs.existsSync(
                            approvedPath,
                        )
                    ) {
                        fs.unlinkSync(
                            approvedPath,
                        );
                    }

                    if (
                        fs.existsSync(
                            pendingPath,
                        )
                    ) {
                        fs.unlinkSync(
                            pendingPath,
                        );
                    }

                    if (
                        fs.existsSync(
                            tempDirectory,
                        )
                    ) {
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
                }
            },
        );
    },
);
