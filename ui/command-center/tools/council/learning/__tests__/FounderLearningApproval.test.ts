import { describe, expect, it } from "vitest";
import fs from "fs";
import os from "os";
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
    FounderDecisionQueue,
} from "../../decision/FounderDecisionQueue";

import {
    FounderLearningApproval,
} from "../FounderLearningApproval";

describe(
    "MXA-AUTO-001.A — Founder-gated Council Learning Approval",
    () => {
        it(
            "persists Founder approval and removes the proposal from pending",
            () => {
                const tempDirectory = fs.mkdtempSync(
                    path.join(
                        os.tmpdir(),
                        "mysticos-founder-learning-approval-",
                    ),
                );

                try {
                    const review = {
                        session: "MXA-AUTO-001.A.4",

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

                    // Keep both proposal storage and decision queue
                    // isolated from real project data.
                    const storage =
                        new ProposalStorage(tempDirectory);

                    const decisionFile = path.join(
                        tempDirectory,
                        "founder-decisions.json",
                    );

                    const decisions =
                        new FounderDecisionQueue(
                            decisionFile,
                        );

                    const savedPath =
                        storage.save(document);

                    const approval =
                        new FounderLearningApproval(
                            decisions,
                            storage,
                        );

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
                        new FounderApprovalQueue(
                            tempDirectory,
                        ).listPending();

                    expect(
                        pendingBefore.some(
                            item =>
                                item.file ===
                                path.basename(savedPath),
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

                    // Verify the durable queue has matching status
                    // and nested approval metadata.
                    const persistedDecisions =
                        JSON.parse(
                            fs.readFileSync(
                                decisionFile,
                                "utf8",
                            ),
                        );

                    const persistedDecision =
                        persistedDecisions.find(
                            (item: {
                                id: string;
                            }) => item.id === decision.id,
                        );

                    expect(
                        persistedDecision.status,
                    ).toBe("APPROVED");

                    expect(
                        persistedDecision.recommendation.proposal.status,
                    ).toBe("APPROVED");

                    expect(
                        persistedDecision.recommendation.founderApproval.decision,
                    ).toBe("APPROVED");

                    const pendingAfter =
                        new FounderApprovalQueue(
                            tempDirectory,
                        ).listPending();

                    expect(
                        pendingAfter.some(
                            item =>
                                item.file ===
                                path.basename(savedPath),
                        ),
                    ).toBe(false);
                } finally {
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
