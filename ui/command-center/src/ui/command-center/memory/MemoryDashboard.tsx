import { useState } from "react";

interface MemoryDashboardProps {
    onClose?: () => void;
}

type MemorySection =
    | "SYSTEM"
    | "EVIDENCE"
    | "DECISION"
    | "ARCHITECTURE"
    | "MEMBERS"
    | "TIMELINE";

export function MemoryDashboard({
    onClose
}: MemoryDashboardProps) {

    const [section, setSection] =
        useState<MemorySection>("SYSTEM");

    const sections: MemorySection[] = [
        "SYSTEM",
        "EVIDENCE",
        "DECISION",
        "ARCHITECTURE",
        "MEMBERS",
        "TIMELINE"
    ];

    return (
        <section
            className="memory-dashboard"
            data-surface="memory-dashboard"
            style={{
                position: "fixed",
                inset: "5vh 5vw",
                zIndex: 100,
                background: "rgba(8, 12, 20, 0.96)",
                color: "#e8edf5",
                border: "1px solid rgba(255,255,255,0.14)",
                borderRadius: "18px",
                padding: "28px",
                overflow: "auto",
                boxShadow: "0 24px 80px rgba(0,0,0,0.55)"
            }}
        >

            <header
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: "24px"
                }}
            >

                <div>
                    <div
                        style={{
                            fontSize: "12px",
                            letterSpacing: "0.18em",
                            opacity: 0.55
                        }}
                    >
                        MYSTICOS MEMORY
                    </div>

                    <h1
                        style={{
                            margin: "8px 0 4px",
                            fontSize: "28px"
                        }}
                    >
                        System Memory
                    </h1>

                    <p style={{ opacity: 0.65 }}>
                        Nh?ng gì MysticOS dang nh? v? chính h? th?ng.
                    </p>
                </div>

                {onClose && (
                    <button
                        onClick={onClose}
                        style={{
                            background: "transparent",
                            color: "inherit",
                            border: "1px solid rgba(255,255,255,0.18)",
                            borderRadius: "8px",
                            padding: "8px 14px",
                            cursor: "pointer"
                        }}
                    >
                        Close
                    </button>
                )}

            </header>


            <nav
                style={{
                    display: "flex",
                    gap: "8px",
                    flexWrap: "wrap",
                    marginBottom: "24px"
                }}
            >

                {sections.map(item => (

                    <button
                        key={item}
                        onClick={() => setSection(item)}
                        style={{
                            background:
                                section === item
                                    ? "rgba(255,255,255,0.14)"
                                    : "transparent",
                            color: "inherit",
                            border: "1px solid rgba(255,255,255,0.12)",
                            borderRadius: "8px",
                            padding: "8px 12px",
                            cursor: "pointer"
                        }}
                    >
                        {item}
                    </button>

                ))}

            </nav>


            <main>

                {section === "SYSTEM" && (
                    <MemoryCard
                        title="System Memory"
                        value="CONNECTED"
                        description="MysticOS memory layer is connected."
                    />
                )}

                {section === "EVIDENCE" && (
                    <MemoryCard
                        title="Evidence Memory"
                        value="AVAILABLE"
                        description="Evidence records can be observed from the Brain evidence layer."
                    />
                )}

                {section === "DECISION" && (
                    <MemoryCard
                        title="Decision Memory"
                        value="AVAILABLE"
                        description="Historical decisions and decision intelligence can be surfaced here."
                    />
                )}

                {section === "ARCHITECTURE" && (
                    <MemoryCard
                        title="Architecture Memory"
                        value="ACTIVE"
                        description="Architecture reports, history, trend and evolution belong here."
                    />
                )}

                {section === "MEMBERS" && (
                    <MemoryCard
                        title="Member Memory"
                        value="CONNECTED"
                        description="System members and their registered capabilities can be observed here."
                    />
                )}

                {section === "TIMELINE" && (
                    <MemoryCard
                        title="Memory Timeline"
                        value="READY"
                        description="Chronological system memory will be surfaced here."
                    />
                )}

            </main>

        </section>
    );
}


function MemoryCard({
    title,
    value,
    description
}: {
    title: string;
    value: string;
    description: string;
}) {

    return (
        <article
            style={{
                border: "1px solid rgba(255,255,255,0.10)",
                borderRadius: "14px",
                padding: "24px",
                background: "rgba(255,255,255,0.035)"
            }}
        >

            <div
                style={{
                    fontSize: "12px",
                    opacity: 0.55,
                    letterSpacing: "0.12em"
                }}
            >
                {title}
            </div>

            <div
                style={{
                    fontSize: "24px",
                    margin: "12px 0"
                }}
            >
                {value}
            </div>

            <div style={{ opacity: 0.65 }}>
                {description}
            </div>

        </article>
    );
}
