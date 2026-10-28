import type {
    FounderCommandCenterState,
} from "../../core/founder/command/FounderCommandCenterContract";

export interface FounderSystemStatePanelProps {
    state: FounderCommandCenterState;
}

export function FounderSystemStatePanel({
    state,
}: FounderSystemStatePanelProps) {
    return (
        <section className="founder-panel founder-system-state-panel">
            <div className="founder-panel-eyebrow">
                SYSTEM STATE
            </div>

            <div className="founder-system-state">
                {state.state}
            </div>

            <div className="founder-state-grid">
                <span>
                    Continuity{" "}
                    {state.continuityProtected
                        ? "PROTECTED"
                        : "UNPROTECTED"}
                </span>

                <span>
                    Evolution{" "}
                    {state.evolutionTracking
                        ? "TRACKING"
                        : "IDLE"}
                </span>

                <span>
                    Emergency{" "}
                    {state.emergencyCapability
                        ? "AVAILABLE"
                        : "UNAVAILABLE"}
                </span>
            </div>
        </section>
    );
}
