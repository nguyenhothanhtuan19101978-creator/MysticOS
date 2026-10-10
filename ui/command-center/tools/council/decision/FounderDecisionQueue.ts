/**
 * MysticOS Founder Decision Queue
 *
 * MXA-AUTO-002.B.3
 *
 * Founder authority boundary.
 */

import fs from "fs";
import path from "path";

export interface DecisionRequest {
    id: string;
    source: string;
    recommendation: unknown;
    status:
        | "PENDING"
        | "APPROVED"
        | "REJECTED";
    requiresFounderDecision: boolean;
    decidedAt?: string;
    decidedBy?: "FOUNDER";
}

export class FounderDecisionQueue {
    private readonly file: string;

    private queue: DecisionRequest[] = [];

    constructor() {
        const directory =
            path.resolve(
                "docs/constitution/decisions",
            );

        fs.mkdirSync(directory, {
            recursive: true,
        });

        this.file =
            path.join(
                directory,
                "founder-decisions.json",
            );

        this.load();
    }

    private load() {
        if (!fs.existsSync(this.file)) {
            this.queue = [];
            return;
        }

        this.queue =
            JSON.parse(
                fs.readFileSync(
                    this.file,
                    "utf8",
                ),
            ) as DecisionRequest[];
    }

    private persist() {
        fs.writeFileSync(
            this.file,
            JSON.stringify(
                this.queue,
                null,
                2,
            ),
            "utf8",
        );
    }

    add(recommendation: unknown) {
        const request: DecisionRequest = {
            id:
                "DECISION-" +
                Date.now(),

            source:
                "MYSTICOS_COUNCIL",

            recommendation,

            status:
                "PENDING",

            requiresFounderDecision:
                true,
        };

        this.queue.push(request);
        this.persist();

        return request;
    }

    list() {
        return this.queue;
    }

    approve(id: string) {
        return this.resolve(
            id,
            "APPROVED",
        );
    }

    reject(id: string) {
        return this.resolve(
            id,
            "REJECTED",
        );
    }

    private resolve(
        id: string,
        status:
            | "APPROVED"
            | "REJECTED",
    ) {
        const request =
            this.queue.find(
                item =>
                    item.id === id,
            );

        if (!request) {
            throw new Error(
                `Founder decision not found: ${id}`,
            );
        }

        if (
            request.status !==
            "PENDING"
        ) {
            throw new Error(
                `Founder decision already resolved: ${id}`,
            );
        }

        request.status = status;
        request.decidedAt =
            new Date().toISOString();
        request.decidedBy =
            "FOUNDER";

        this.persist();

        return request;
    }
}
