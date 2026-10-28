import type {
    DecisionHandoff,
} from "../../core/founder/intelligence/FounderIntelligenceDecisionHandoff";

export interface FounderDecisionHandoffPanelProps {
    handoff?: DecisionHandoff;
    readiness?: {
        ready: boolean;
        reason: string;
    };
}

export function FounderDecisionHandoffPanel({
    handoff,
    readiness,
}: FounderDecisionHandoffPanelProps) {
    if (!handoff) {
        return (
            <section className="founder-panel founder-handoff-panel">
                <div className="founder-panel-eyebrow">
                    DECISION HANDOFF
                </div>

                <div className="founder-empty-state">
                    No decision context prepared.
                </div>

                <div className="founder-readiness founder-readiness-not-ready">
                    <strong>COMMAND READINESS</strong>
                    <span>
                        Not ready for Founder review
                    </span>
                </div>
            </section>
        );
    }

    return (
        <section className="founder-panel founder-handoff-panel">
            <div className="founder-panel-eyebrow">
                DECISION HANDOFF
            </div>

            <div className="founder-handoff-title">
                Prepared for Founder review
            </div>

            <p className="founder-handoff-summary">
                {handoff.summary}
            </p>

            <div className="founder-handoff-meta">
                <span>Insight: {handoff.insightId}</span>
                <span>Source: {handoff.source}</span>
            </div>

            <div
                className={
                    readiness?.ready
                        ? "founder-readiness founder-readiness-ready"
                        : "founder-readiness founder-readiness-not-ready"
                }
            >
                <strong>
                    COMMAND READINESS
                </strong>

                <span>
                    {readiness?.ready
                        ? "Ready for Founder review"
                        : readiness?.reason ??
                          "Readiness has not been established"}
                </span>
            </div>
        </section>
    );
}
