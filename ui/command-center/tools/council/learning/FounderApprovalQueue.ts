/**
 * MysticOS Founder Approval Queue
 *
 * MXA-AUTO-001.A.5.3.3
 *
 * Manages Learning Proposals waiting
 * for Founder decision.
 */

import fs from "fs";
import path from "path";

import type {
    LearningProposalDocument,
} from "./LearningProposal";

export class FounderApprovalQueue {
    private directory: string;

    constructor() {
        this.directory =
            path.resolve(
                "docs/constitution/proposals",
            );
    }

    listPending() {
        if (
            !fs.existsSync(
                this.directory,
            )
        ) {
            return [];
        }

        return fs
            .readdirSync(
                this.directory,
            )
            .filter(
                file =>
                    file.endsWith(".json"),
            )
            .filter(file => {
                const target =
                    path.join(
                        this.directory,
                        file,
                    );

                try {
                    const document =
                        JSON.parse(
                            fs.readFileSync(
                                target,
                                "utf8",
                            ),
                        ) as LearningProposalDocument;

                    return (
                        document.status ===
                        "PENDING_FOUNDER_APPROVAL"
                    );
                } catch {
                    return false;
                }
            })
            .map(file => ({
                file,
                status:
                    "PENDING_FOUNDER_APPROVAL" as const,
            }));
    }

    getCount() {
        return this.listPending().length;
    }
}
