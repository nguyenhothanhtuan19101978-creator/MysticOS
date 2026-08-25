/**
 * MysticOS Presence Panel
 *
 * MCK-UI-REALITY-010
 *
 * Visualization of authoritative Reality Presence.
 *
 * Boundary:
 *
 * MysticRealityState.presence
 *          ↓
 * RealityPresenceMapper
 *          ↓
 * PresencePanel
 *
 * MUST NOT contain:
 * - runtime execution
 * - persistence
 * - decision logic
 * - Reality mutation
 */

import type {
    RealityPresenceViewModel,
} from "./RealityPresenceMapper";


interface PresencePanelProps {

    presence:
        RealityPresenceViewModel;

}


export function PresencePanel({

    presence,

}: PresencePanelProps) {

    const active =
        presence.active;


    return (

        <article
            className="reality-panel"
            style={{
                minWidth: 0,
                padding: "14px 16px",
                boxSizing: "border-box",

                border:
                    "1px solid rgba(255,255,255,0.07)",

                borderRadius:
                    "12px",

                background:
                    "rgba(255,255,255,0.025)",

                color:
                    "rgba(255,255,255,0.88)",

                overflow:
                    "hidden",
            }}
        >

            <header
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "10px",
                }}
            >

                <div>

                    <div
                        style={{
                            fontSize: "9px",
                            letterSpacing: "0.14em",
                            textTransform: "uppercase",
                            color:
                                "rgba(255,255,255,0.35)",
                        }}
                    >
                        REALITY
                    </div>


                    <h2
                        style={{
                            margin: "4px 0 0",
                            fontSize: "13px",
                            fontWeight: 500,
                        }}
                    >
                        Living Presence
                    </h2>

                </div>


                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",

                        fontSize: "9px",
                        letterSpacing: "0.08em",

                        color:
                            "rgba(255,255,255,0.38)",
                    }}
                >

                    <span
                        style={{
                            width: "6px",
                            height: "6px",

                            borderRadius: "50%",

                            background:
                                active
                                    ? "rgba(100,220,160,0.9)"
                                    : "rgba(255,255,255,0.22)",

                            boxShadow:
                                active
                                    ? "0 0 8px rgba(100,220,160,0.28)"
                                    : "none",
                        }}
                    />

                    {active ? "ACTIVE" : "QUIET"}

                </div>

            </header>


            <div
                style={{
                    marginTop: "12px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "5px",
                }}
            >

                {
                    presence.entities.length === 0

                        ?

                    (
                        <div
                            style={{
                                padding:
                                    "10px 0",

                                fontSize: "11px",

                                color:
                                    "rgba(255,255,255,0.30)",
                            }}
                        >
                            No active reality entities
                        </div>
                    )

                        :

                    (
                        presence.entities.map(
                            entity => (

                                <div
                                    key={entity}
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "8px",

                                        padding:
                                            "7px 9px",

                                        borderRadius: "7px",

                                        background:
                                            "rgba(255,255,255,0.018)",

                                        color:
                                            "rgba(255,255,255,0.66)",

                                        fontSize: "10px",
                                    }}
                                >

                                    <span
                                        style={{
                                            width: "5px",
                                            height: "5px",

                                            flexShrink: 0,

                                            borderRadius: "50%",

                                            background:
                                                "rgba(120,180,255,0.72)",
                                        }}
                                    />

                                    <span
                                        style={{
                                            overflow: "hidden",
                                            textOverflow: "ellipsis",
                                            whiteSpace: "nowrap",
                                        }}
                                    >
                                        {entity}
                                    </span>

                                </div>

                            )
                        )
                    )

                }

            </div>


            <div
                style={{
                    marginTop: "10px",

                    fontSize: "9px",

                    color:
                        "rgba(255,255,255,0.25)",
                }}
            >
                {presence.count} reality entit{presence.count === 1 ? "y" : "ies"}
            </div>

        </article>

    );

}