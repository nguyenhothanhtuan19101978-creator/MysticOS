import type { ReactNode } from "react";

type TempleVisualState =
    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "ALERT";

interface TempleShellProps {
    title?: string;
    state?: string;
    children: ReactNode;
    visualState?: TempleVisualState;
}

export function TempleShell({
    title = "MysticOS Bí Cảnh",
    state = "READY",
    children,
    visualState = "IDLE",
}: TempleShellProps) {

    const visual =
        visualState === "ALERT"
            ? {
                border: "rgba(255,150,130,0.55)",
                glow: "rgba(255,90,90,0.28)",
                crest: "rgba(255,190,150,0.96)",
            }
            : visualState === "ACTIVE"
                ? {
                    border: "rgba(220,210,255,0.48)",
                    glow: "rgba(100,140,255,0.28)",
                    crest: "rgba(255,231,160,0.92)",
                }
                : visualState === "FOCUS"
                    ? {
                        border: "rgba(180,200,255,0.34)",
                        glow: "rgba(100,150,255,0.18)",
                        crest: "rgba(255,225,150,0.68)",
                    }
                    : {
                        border: "rgba(170,190,255,0.18)",
                        glow: "rgba(100,130,255,0.08)",
                        crest: "rgba(255,220,145,0.42)",
                    };

    return (
        <section
            data-temple-shell="living-space"
            data-temple-title={title}
            data-temple-state={state}
            data-temple-visual-state={visualState}
            style={{
                position: "relative",
                width: "100%",
                height: "100%",
                minHeight: 0,

                display: "flex",
                flexDirection: "column",

                overflow: "hidden",

                border: `1px solid ${visual.border}`,
                boxShadow: `0 0 42px ${visual.glow}`,
                background: "rgba(5,8,22,0.18)",

                isolation: "isolate",

                /*
                 * CRITICAL:
                 *
                 * TempleShell is visual only.
                 * It must NEVER become the pointer target.
                 */
                pointerEvents: "none",
            }}
        >

            <header
                data-temple-header="true"
                style={{
                    position: "relative",
                    zIndex: 2,
                    flexShrink: 0,

                    padding: "12px 16px",

                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",

                    borderBottom:
                        `1px solid ${visual.border}`,

                    pointerEvents: "none",
                }}
            >

                <span
                    data-temple-crest="true"
                    style={{
                        color: visual.crest,
                        fontWeight: 700,
                        letterSpacing: "0.08em",
                    }}
                >
                    {title}
                </span>

                <span
                    data-temple-state="label"
                    style={{
                        opacity: 0.72,
                        fontSize: 12,
                        letterSpacing: "0.06em",
                    }}
                >
                    {state}
                </span>

            </header>


            <div
                data-temple-content="true"
                style={{
                    position: "relative",

                    flex: 1,
                    minHeight: 0,

                    overflow: "hidden",

                    /*
                     * CRITICAL:
                     *
                     * Do NOT capture the pointer.
                     * Children that are actual controls may
                     * explicitly enable pointer-events.
                     */
                    pointerEvents: "none",
                }}
            >

                {children}

            </div>

        </section>
    );
}