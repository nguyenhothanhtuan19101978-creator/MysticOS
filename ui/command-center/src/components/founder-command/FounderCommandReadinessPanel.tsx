import type {
    CommandPreview,
} from "../../core/founder/intelligence/FounderIntelligenceCommandPreview";
import {
    FounderIntelligenceCommandReadinessGate,
} from "../../core/founder/intelligence/FounderIntelligenceCommandReadinessGate";
import type {
    FounderInsight,
} from "../../core/founder/intelligence/FounderInsightBoundary";

export interface FounderCommandReadinessPanelProps {
    insight?: FounderInsight;
    preview?: CommandPreview;
}

export function FounderCommandReadinessPanel({
    insight,
    preview,
}: FounderCommandReadinessPanelProps) {
    if (!insight || !preview) {
        return (
            <section className="founder-panel founder-readiness-panel">
                <div className="founder-panel-eyebrow">
                    COMMAND READINESS
                </div>

                <div className="founder-readiness-status">
                    WAITING
                </div>

                <p>
                    No command preparation is currently
                    available for Founder review.
                </p>
            </section>
        );
    }

    const readiness =
        FounderIntelligenceCommandReadinessGate.check(
            insight,
        );

    return (
        <section className="founder-panel founder-readiness-panel">
            <div className="founder-panel-eyebrow">
                COMMAND READINESS
            </div>

            <div
                className={
                    readiness.ready
                        ? "founder-readiness-status ready"
                        : "founder-readiness-status blocked"
                }
            >
                {readiness.ready
                    ? "READY FOR FOUNDER REVIEW"
                    : "NOT READY"}
            </div>

            <div className="founder-readiness-title">
                {preview.title}
            </div>

            <p>
                {preview.description}
            </p>

            <div className="founder-readiness-meta">
                <span>
                    Insight: {preview.sourceInsight}
                </span>

                <span>
                    Gate: {readiness.reason}
                </span>
            </div>
        </section>
    );
}
