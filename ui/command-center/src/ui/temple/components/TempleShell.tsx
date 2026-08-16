import type {
    ReactNode
} from "react";

import {
    TempleAtmosphere
} from "../TempleAtmosphere";

type TempleVisualState =
    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "ALERT";

interface Props {

    title: string;

    state: string;

    children: ReactNode;

    visualState?: TempleVisualState;

}

export function TempleShell({

    title,

    state,

    children,

    visualState = "IDLE"

}: Props) {

    const visual =
        visualState === "ALERT"
            ? {
                border: "rgba(255,150,130,0.55)",
                glow: "rgba(255,90,90,0.28)",
                crest: "rgba(255,190,150,0.96)"
            }
            : visualState === "ACTIVE"
                ? {
                    border: "rgba(220,210,255,0.48)",
                    glow: "rgba(100,140,255,0.28)",
                    crest: "rgba(255,231,160,0.92)"
                }
                : visualState === "FOCUS"
                    ? {
                        border: "rgba(180,200,255,0.34)",
                        glow: "rgba(100,150,255,0.18)",
                        crest: "rgba(255,225,150,0.68)"
                    }
                    : {
                        border: "rgba(170,190,255,0.18)",
                        glow: "rgba(100,130,255,0.08)",
                        crest: "rgba(255,220,145,0.42)"
                    };

    return (

        <section
            data-temple-shell="living-space"
            data-temple-visual-state={visualState}
            style={{
                position: "relative",
zIndex: 10,`r`n                isolation: "isolate",`r`n                width: "100%",
                height: "100%",
                minHeight: 0,
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
                boxSizing: "border-box",

                background: `
                    radial-gradient(
                        ellipse at center,
                        rgba(24,32,74,0.06) 0%,
                        rgba(5,8,22,0.08) 45%,
                        rgba(2,3,10,0.12) 100%
                    )
                `,

                border: `1px solid ${visual.border}`,

                borderRadius: "28px",

                boxShadow: `
                    0 0 0 1px rgba(255,255,255,0.035) inset,
                    0 0 35px ${visual.glow},
                    0 0 90px ${visual.glow},
                    inset 0 0 60px rgba(20,30,90,0.08)
                `,

                color: "#ffffff",

                transition: `
                    border-color 500ms ease,
                    box-shadow 700ms ease
                `
            }}
        >

            <TempleAtmosphere />

            <div
                aria-hidden="true"
                style={{
                    position: "absolute",
                    inset: "10px",
                    border: "1px solid rgba(255,220,150,0.14)",
                    borderRadius: "21px",
                    pointerEvents: "none",
                    zIndex: 20
                }}
            />

            <div
                aria-hidden="true"
                style={{
                    position: "absolute",
                    inset: "22px",
                    border: "1px solid rgba(130,160,255,0.09)",
                    borderRadius: "16px",
                    pointerEvents: "none",
                    zIndex: 20
                }}
            />

            <div
                aria-hidden="true"
                style={{
                    position: "absolute",
                    inset: 0,
                    pointerEvents: "none",
                    zIndex: 30
                }}
            >

                <span
                    style={{
                        position: "absolute",
                        top: "14px",
                        left: "18px",
                        width: "28px",
                        height: "28px",
                        borderTop: "2px solid rgba(255,225,155,0.72)",
                        borderLeft: "2px solid rgba(255,225,155,0.72)",
                        borderTopLeftRadius: "10px"
                    }}
                />

                <span
                    style={{
                        position: "absolute",
                        top: "14px",
                        right: "18px",
                        width: "28px",
                        height: "28px",
                        borderTop: "2px solid rgba(255,225,155,0.72)",
                        borderRight: "2px solid rgba(255,225,155,0.72)",
                        borderTopRightRadius: "10px"
                    }}
                />

                <span
                    style={{
                        position: "absolute",
                        bottom: "14px",
                        left: "18px",
                        width: "28px",
                        height: "28px",
                        borderBottom: "2px solid rgba(255,225,155,0.72)",
                        borderLeft: "2px solid rgba(255,225,155,0.72)",
                        borderBottomLeftRadius: "10px"
                    }}
                />

                <span
                    style={{
                        position: "absolute",
                        bottom: "14px",
                        right: "18px",
                        width: "28px",
                        height: "28px",
                        borderBottom: "2px solid rgba(255,225,155,0.72)",
                        borderRight: "2px solid rgba(255,225,155,0.72)",
                        borderBottomRightRadius: "10px"
                    }}
                />

            </div>

            <header
                style={{
                    position: "relative",
                    zIndex: 40,
                    flex: "0 0 auto",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "22px 28px 14px",
                    textAlign: "center",
                    pointerEvents: "none"
                }}
            >

                <div
                    aria-hidden="true"
                    style={{
                        position: "relative",
zIndex: 10,`r`n                        isolation: "isolate",`r`n                        width: "42px",`r`n                        height: "42px",
                        marginBottom: "8px",
                        display: "grid",
                        placeItems: "center",
                        border: `1px solid ${visual.crest}`,
                        borderRadius: "50%",
                        boxShadow: `
                            0 0 18px ${visual.glow},
                            inset 0 0 14px ${visual.glow}
                        `
                    }}
                >

                    <span
                        style={{
                            width: "12px",
                            height: "12px",
                            transform: "rotate(45deg)",
                            border: `1px solid ${visual.crest}`,
                            boxShadow: `0 0 18px ${visual.crest}`
                        }}
                    />

                </div>

                <div
                    style={{
                        fontSize: "10px",
                        fontWeight: 700,
                        letterSpacing: "5px",
                        color: "rgba(190,205,255,0.72)",
                        textTransform: "uppercase"
                    }}
                >
                    MYSTICOS SANCTUARY
                </div>

                <h1
                    style={{
                        margin: "5px 0 0",
                        color: "#ffe7a0",
                        fontSize: "clamp(20px, 3vw, 32px)",
                        fontWeight: 800,
                        lineHeight: 1.1,
                        letterSpacing: "4px",
                        textShadow: `
                            0 0 18px rgba(255,220,120,0.48),
                            0 0 38px rgba(100,130,255,0.18)
                        `
                    }}
                >

                    ðŸ› {title}

                    {title}
                </h1>

                <span
                    style={{
                        display: "block",
                        marginTop: "7px",
                        color: "#c9d8ff",
                        fontSize: "12px",
                        letterSpacing: "2px",
                        opacity: 0.82
                    }}
                >
                    {state}
                </span>

                <div
                    aria-hidden="true"
                    style={{
                        width: "min(280px, 70%)",
                        height: "1px",
                        marginTop: "14px",
                        background: `
                            linear-gradient(
                                90deg,
                                transparent,
                                rgba(255,220,150,0.48),
                                transparent
                            )
                        `
                    }}
                />

            </header>

            <div
                data-temple-central-sanctuary="true"
                style={{
                    position: "relative",
                    zIndex: 10,
                    flex: 1,
                    minHeight: 0,
                    height: "100%",
                    overflow: "hidden",
                    boxSizing: "border-box",
                    margin: "0 30px 30px",
                    borderRadius: "18px",
                    border: "1px solid rgba(150,175,255,0.12)",
                    background: "rgba(2,5,18,0.025)",
                    boxShadow: `
                        inset 0 0 35px rgba(50,70,160,0.05),
                        0 0 24px rgba(50,80,180,0.04)
                    `,
                    isolation: "isolate"
                }}
            >

                <div
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        inset: 0,
                        zIndex: 20,
                        pointerEvents: "none",
                        borderRadius: "18px",
                        boxShadow: `
                            inset 0 0 45px rgba(40,60,150,0.08)
                        `
                    }}
                />

                <div
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        top: "10%",
                        bottom: "10%",
                        left: "50%",
                        width: "1px",
                        transform: "translateX(-50%)",
                        background: `
                            linear-gradient(
                                180deg,
                                transparent,
                                rgba(150,180,255,0.10),
                                transparent
                            )
                        `,
                        pointerEvents: "none",
                        zIndex: 25
                    }}
                />

                <div
                    data-temple-reality-content="true"
                    style={{
                        position: "absolute",
                        inset: 0,
                        zIndex: 5,
                        overflow: "hidden",
                        background: "transparent"
                    }}
                >
                    {children}
                </div>

            </div>

        </section>

    );

}
