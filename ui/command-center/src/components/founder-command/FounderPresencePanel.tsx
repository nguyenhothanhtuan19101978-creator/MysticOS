
export interface FounderPresencePanelProps {
    authority?: "FOUNDER";
    sovereigntyActive?: boolean;
}

export function FounderPresencePanel({
    authority = "FOUNDER",
    sovereigntyActive = true,
}: FounderPresencePanelProps) {
    return (
        <section className="founder-panel founder-presence-panel">
            <div className="founder-panel-eyebrow">
                FOUNDER PRESENCE
            </div>

            <div className="founder-presence-title">
                Founder
            </div>

            <div className="founder-presence-meta">
                <span>Authority: {authority}</span>
                <span>
                    Sovereignty:{" "}
                    {sovereigntyActive ? "ACTIVE" : "INACTIVE"}
                </span>
            </div>
        </section>
    );
}
