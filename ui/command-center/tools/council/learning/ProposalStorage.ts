/**
 * MysticOS Constitution Proposal Storage
 *
 * MXA-AUTO-001.A.5.3.2
 *
 * Stores proposals for Founder review.
 */

import fs from "fs";
import path from "path";

import type {
    LearningProposalDocument,
    LearningProposalDecision,
    LearningProposalStatus,
} from "./LearningProposal";

export class ProposalStorage {
    private directory: string;

    constructor(
    directory = path.resolve(
        "docs/constitution/proposals",
    ),
) {
    this.directory = directory;

    fs.mkdirSync(this.directory, {
        recursive: true,
    });
}

    save(proposal: LearningProposalDocument) {
        const filename =
            "proposal-" +
            Date.now() +
            ".json";

        const target =
            path.join(
                this.directory,
                filename,
            );

        fs.writeFileSync(
            target,
            JSON.stringify(
                proposal,
                null,
                2,
            ),
            "utf8",
        );

        return target;
    }
    
    listApproved() {
    if (!fs.existsSync(this.directory)) {
        return [];
    }

    return fs
        .readdirSync(this.directory)
        .filter(
            filename =>
                filename.endsWith(".json"),
        )
        .flatMap(filename => {
            const target =
                path.join(
                    this.directory,
                    filename,
                );

            try {
                const document =
                    JSON.parse(
                        fs.readFileSync(
                            target,
                            "utf8",
                        ),
                    ) as LearningProposalDocument;

                if (
                    document.status !==
                    "APPROVED"
                ) {
                    return [];
                }

                return [
                    {
                        file: target,
                        document,
                    },
                ];
            } catch {
                return [];
            }
        });
}
    updateDecision(
        target: string,
        status: Extract<
            LearningProposalStatus,
            "APPROVED" | "REJECTED"
        >,
        decision: LearningProposalDecision,
    ) {
        if (!fs.existsSync(target)) {
            throw new Error(
                `Learning proposal not found: ${target}`,
            );
        }

        const document =
            JSON.parse(
                fs.readFileSync(
                    target,
                    "utf8",
                ),
            ) as LearningProposalDocument;

        if (
            document.status !==
            "PENDING_FOUNDER_APPROVAL"
        ) {
            throw new Error(
                `Learning proposal is not pending Founder approval: ${target}`,
            );
        }

        const updated: LearningProposalDocument = {
            ...document,
            status,
            decision,
        };

        fs.writeFileSync(
            target,
            JSON.stringify(
                updated,
                null,
                2,
            ),
            "utf8",
        );

        return updated;
    }
}
