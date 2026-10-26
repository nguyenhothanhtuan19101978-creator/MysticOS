import type {
    IssueIntelligenceContract
} from "../contract/IssueIntelligenceContract";

import type {
    RepositoryIssueContract
} from "../contract/RepositoryIssueContract";

interface IssueEvidence {
    evidenceId: string;
    findings?: string[];
    confidence?: number;
}

function isIssueEvidence(value: unknown): value is IssueEvidence {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    const evidence = value as Record<string, unknown>;

    return (
        typeof evidence.evidenceId === "string" &&
        (evidence.findings === undefined ||
            (Array.isArray(evidence.findings) &&
                evidence.findings.every(
                    (finding: unknown) => typeof finding === "string"
                ))) &&
        (evidence.confidence === undefined ||
            typeof evidence.confidence === "number")
    );
}

export class IssueIntelligenceEngine
    implements IssueIntelligenceContract {

    analyze(evidence: unknown): RepositoryIssueContract[] {
        if (!isIssueEvidence(evidence)) {
            return [];
        }

        const issues: RepositoryIssueContract[] = [];
        const signals: string[] = evidence.findings ?? [];

        for (const signal of signals) {
            issues.push({
                issueId: `issue-${Date.now()}`,
                evidenceId: evidence.evidenceId,
                category: this.detectCategory(signal),
                severity: this.detectSeverity(signal),
                title: "Repository improvement signal detected",
                description: signal,
                confidence: evidence.confidence ?? 0.5,
                detectedAt: Date.now()
            });
        }

        return issues;
    }

    private detectCategory(
        signal: string
    ): RepositoryIssueContract["category"] {
        const value = signal.toLowerCase();

        if (value.includes("architecture")) {
            return "ARCHITECTURE";
        }

        if (value.includes("build")) {
            return "BUILD";
        }

        if (value.includes("dependency")) {
            return "DEPENDENCY";
        }

        return "QUALITY";
    }

    private detectSeverity(
        signal: string
    ): RepositoryIssueContract["severity"] {
        const value = signal.toLowerCase();

        if (value.includes("critical")) {
            return "CRITICAL";
        }

        if (value.includes("risk")) {
            return "HIGH";
        }

        return "MEDIUM";
    }
}
