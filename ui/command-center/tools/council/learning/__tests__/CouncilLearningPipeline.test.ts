import { describe, expect, it } from "vitest";
import fs from "fs";
import path from "path";

import { CouncilLearningExtractor } from "../CouncilLearningExtractor";
import { ProposalStorage } from "../ProposalStorage";
import { FounderApprovalQueue } from "../FounderApprovalQueue";
import type { LearningProposalDocument } from "../LearningProposal";


describe(
    "MXA-AUTO-001.A.5.2 — Council Learning Proposal Pipeline",
    () => {

        it(
            "converts a self-review into a Founder-gated proposal and queues it",
            () => {

                const review = {
                    session:
                        "MXA-AUTO-001.A.4",

                    evaluation: {
                        effectiveness:
                            "Council automation pipeline executed",

                        strengths: [
                            "Automation first",
                            "Architecture verification"
                        ],

                        weaknesses: [
                            "Need stronger self-learning loop"
                        ],

                        lessons: [
                            "Verify runtime before registration"
                        ]
                    }
                };


                const proposal =
                    new CouncilLearningExtractor()
                        .extract(
                            review
                        );


                expect(
                    proposal.sourceSession
                )
                    .toBe(
                        "MXA-AUTO-001.A.4"
                    );


                expect(
                    proposal.lessons
                )
                    .toContain(
                        "Verify runtime before registration"
                    );


                expect(
                    proposal.improvementAreas
                )
                    .toContain(
                        "Need stronger self-learning loop"
                    );


                expect(
                    proposal.requiresFounderApproval
                )
                    .toBe(true);


                const document:
                    LearningProposalDocument = {

                    id:
                        "TEST-LEARNING-A5.2",

                    createdAt:
                        new Date().toISOString(),

                    proposal,

                    status:
                        "PENDING_FOUNDER_APPROVAL"
                };


                expect(
                    document.status
                )
                    .toBe(
                        "PENDING_FOUNDER_APPROVAL"
                    );


                expect(
                    document.proposal
                        .requiresFounderApproval
                )
                    .toBe(true);


                expect(
                    document
                )
                    .not
                    .toHaveProperty(
                        "decision",
                        "APPROVED"
                    );


                const proposalDirectory =
                    path.resolve(
                        "docs/constitution/proposals"
                    );


                const before =
                    new Set(
                        fs.existsSync(
                            proposalDirectory
                        )
                            ? fs.readdirSync(
                                proposalDirectory
                            )
                            : []
                    );


                const savedPath =
                    new ProposalStorage()
                        .save(
                            document
                        );


                expect(
                    fs.existsSync(
                        savedPath
                    )
                )
                    .toBe(true);


                const queue =
                    new FounderApprovalQueue();


                const pending =
                    queue.listPending();


                const createdFile =
                    path.basename(
                        savedPath
                    );


                expect(
                    pending.some(
                        item =>
                            item.file ===
                            createdFile
                    )
                )
                    .toBe(true);


                expect(
                    pending.find(
                        item =>
                            item.file ===
                            createdFile
                    )?.status
                )
                    .toBe(
                        "PENDING_FOUNDER_APPROVAL"
                    );


                const persisted =
                    JSON.parse(
                        fs.readFileSync(
                            savedPath,
                            "utf8"
                        )
                    );


                expect(
                    persisted.proposal
                        .sourceSession
                )
                    .toBe(
                        "MXA-AUTO-001.A.4"
                    );


                expect(
                    persisted.proposal
                        .requiresFounderApproval
                )
                    .toBe(true);


                expect(
                    persisted.status
                )
                    .toBe(
                        "PENDING_FOUNDER_APPROVAL"
                    );


                expect(
                    persisted
                )
                    .not
                    .toHaveProperty(
                        "decision",
                        "APPROVED"
                    );


                // Cleanup only the proposal created by this test.
                if (
                    !before.has(
                        createdFile
                    )
                ) {
                    fs.unlinkSync(
                        savedPath
                    );
                }

            }
        );

    }
);