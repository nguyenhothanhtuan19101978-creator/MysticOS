import { describe, expect, it } from "vitest";
import fs from "fs";
import path from "path";

import {
    CouncilLearningExtractor,
} from "../CouncilLearningExtractor";

import {
    ProposalStorage,
} from "../ProposalStorage";

import {
    FounderApprovalQueue,
} from "../FounderApprovalQueue";

import {
    FounderLearningApproval,
} from "../FounderLearningApproval";

describe(
    "MXA-AUTO-001.A — Founder-gated Council Learning Approval",
    () => {
        it(
            "persists Founder approval and removes the proposal from pending",
            () => {
                const review = {
                    session:
                        "MXA-AUTO-001.A.4",

                    evaluation: {
                        effectiveness:
                            "Council automation pipeline executed",

                        strengths: [
                            "Automation first",
                        ],

                        weaknesses: [
                            "Need stronger self-learning loop",
                        ],

                        lessons: [
                            "Verify runtime before registration",
                        ],
                    },
                };

                const proposal =
                    new CouncilLearningExtractor()
                        .extract(review);

                const document = {
                    id:
                        "TEST-LEARNING-FAMILY-A-" +
                        Date.now(),

                    createdAt:
                        new Date().toISOString(),

                    proposal,

                    status:
                        "PENDING_FOUNDER_APPROVAL" as const,
                };

                const storage =
                    new ProposalStorage();

                const savedPath =
                    storage.save(
                        document,
                    );

                try {
                    const approval =
                        new FounderLearningApproval();

                    const decision =
                        approval.submit(
                            savedPath,
                            document,
                        );

                    expect(
                        decision.status,
                    ).toBe("PENDING");

                    expect(
                        decision.requiresFounderDecision,
                    ).toBe(true);

                    const pendingBefore =
                        new FounderApprovalQueue()
                            .listPending();

                    expect(
                        pendingBefore.some(
                            item =>
                                item.file ===
                                path.basename(
                                    savedPath,
                                ),
                        ),
                    ).toBe(true);

                    const approved =
                        approval.approve(
                            decision.id,
                        );

                    expect(
                        approved.status,
                    ).toBe("APPROVED");

                    expect(
                        approved.decision?.decision,
                    ).toBe("APPROVED");

                    expect(
                        approved.decision?.decidedBy,
                    ).toBe("FOUNDER");

                    const persisted =
                        JSON.parse(
                            fs.readFileSync(
                                savedPath,
                                "utf8",
                            ),
                        );

                    expect(
                        persisted.status,
                    ).toBe("APPROVED");

                    expect(
                        persisted.decision.decision,
                    ).toBe("APPROVED");

                    expect(
                        persisted.decision.decidedBy,
                    ).toBe("FOUNDER");

                    const pendingAfter =
                        new FounderApprovalQueue()
                            .listPending();

                    expect(
                        pendingAfter.some(
                            item =>
                                item.file ===
                                path.basename(
                                    savedPath,
                                ),
                        ),
                    ).toBe(false);
                } finally {
                    if (
                        fs.existsSync(
                            savedPath,
                        )
                    ) {
                        fs.unlinkSync(
                            savedPath,
                        );
                    }
                }
            },
        );
    },
);
