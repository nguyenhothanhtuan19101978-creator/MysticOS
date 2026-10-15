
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

    constructor(
        filePath = path.resolve(
            "docs/constitution/decisions/founder-decisions.json",
        ),
    ) {
        this.file = path.resolve(filePath);

        fs.mkdirSync(
            path.dirname(this.file),
            { recursive: true },
        );

        this.load();
    }

    private load() {
        if (!fs.existsSync(this.file)) {
            this.queue = [];
            return;
        }

        const content = fs.readFileSync(
            this.file,
            "utf8",
        );

        const parsed: unknown = JSON.parse(content);

        if (!Array.isArray(parsed)) {
            throw new Error(
                `Invalid Founder decision history: expected an array in ${this.file}`,
            );
        }

        this.queue = parsed as DecisionRequest[];
    }

    private persist() {
        fs.mkdirSync(
            path.dirname(this.file),
            { recursive: true },
        );

        fs.writeFileSync(
            this.file,
            JSON.stringify(this.queue, null, 2),
            "utf8",
        );
    }

    add(recommendation: unknown): DecisionRequest {
        const request: DecisionRequest = {
            id: `DECISION-${Date.now()}`,
            source: "MYSTICOS_COUNCIL",
            recommendation,
            status: "PENDING",
            requiresFounderDecision: true,
        };

        this.queue.push(request);
        this.persist();

        return request;
    }

    list(): DecisionRequest[] {
        return this.queue;
    }

    get(id: string): DecisionRequest {
        const request = this.queue.find(
            item => item.id === id,
        );

        if (!request) {
            throw new Error(
                `Founder decision not found: ${id}`,
            );
        }

        return request;
    }

    resolveWithRecommendation(
        id: string,
        status: "APPROVED" | "REJECTED",
        recommendation: unknown,
    ): DecisionRequest {
        const request = this.get(id);

        if (request.status !== "PENDING") {
            throw new Error(
                `Founder decision already resolved: ${id}`,
            );
        }

        // Preserve the old state in memory if persistence fails.
        const previous = { ...request };

        request.recommendation = recommendation;
        request.status = status;
        request.decidedAt = new Date().toISOString();
        request.decidedBy = "FOUNDER";

        try {
            this.persist();
        } catch (error) {
            Object.assign(request, previous);
            throw error;
        }

        return request;
    }

    approve(id: string): DecisionRequest {
        return this.resolve(id, "APPROVED");
    }

    reject(id: string): DecisionRequest {
        return this.resolve(id, "REJECTED");
    }

    private resolve(
        id: string,
        status: "APPROVED" | "REJECTED",
    ): DecisionRequest {
        const request = this.get(id);

        if (request.status !== "PENDING") {
            throw new Error(
                `Founder decision already resolved: ${id}`,
            );
        }

        const previous = { ...request };

        request.status = status;
        request.decidedAt = new Date().toISOString();
        request.decidedBy = "FOUNDER";

        try {
            this.persist();
        } catch (error) {
            Object.assign(request, previous);
            throw error;
        }

        return request;
    }
}
