import type {
    FounderCommandCenterState,
} from "../../core/founder/command/FounderCommandCenterContract";

import type {
    DecisionHandoff,
} from "../../core/founder/intelligence/FounderIntelligenceDecisionHandoff";

import type {
    FounderInsight,
} from "../../core/founder/intelligence/FounderInsightBoundary";

import {
    FounderIntelligenceCommandReadinessGate,
} from "../../core/founder/intelligence/FounderIntelligenceCommandReadinessGate";

import {
    FounderIntelligenceCommandPreview,
} from "../../core/founder/intelligence/FounderIntelligenceCommandPreview";

import { FounderPresencePanel } from "./FounderPresencePanel";
import { FounderSystemStatePanel } from "./FounderSystemStatePanel";
import { FounderCommandPanel } from "./FounderCommandPanel";
import { FounderDecisionHandoffPanel } from "./FounderDecisionHandoffPanel";
import { FounderCommandReadinessPanel } from "./FounderCommandReadinessPanel";

export interface FounderCommandSurfaceProps {
    state: FounderCommandCenterState;
    handoff?: DecisionHandoff;
    insight?: FounderInsight;
}

export function FounderCommandSurface({
    state,
    handoff,
    insight,
}: FounderCommandSurfaceProps) {
    const readiness = insight
        ? FounderIntelligenceCommandReadinessGate.check(
              insight,
          )
        : undefined;

    const preview =
        handoff && readiness?.ready
            ? FounderIntelligenceCommandPreview.create(
                  handoff,
              )
            : undefined;

    return (
        <main className="founder-command-surface">
            <header className="founder-command-header">
                <div>
                    <div className="founder-panel-eyebrow">
                        MYSTICOS
                    </div>

                    <h1>
                        Founder Command Center
                    </h1>
                </div>

                <div className="founder-command-state">
                    SYSTEM: {state.state}
                </div>
            </header>

            <div className="founder-command-top-grid">
                <FounderPresencePanel
                    authority={state.authority}
                    sovereigntyActive={
                        state.sovereigntyActive
                    }
                />

                <FounderSystemStatePanel
                    state={state}
                />
            </div>

            <FounderDecisionHandoffPanel
                handoff={handoff}
                readiness={readiness}
            />

            <FounderCommandReadinessPanel
                insight={insight}
                preview={preview}
            />

            <FounderCommandPanel />
        </main>
    );
}