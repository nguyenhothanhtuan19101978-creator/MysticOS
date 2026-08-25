/**
 * MysticOS Reality Activity Panel
 *
 * MCK-UI-REALITY-010
 *
 * Visualization-only projection of Reality activity.
 */

import type {
    RealityActivityViewModel,
} from "./RealityActivityMapper";


interface RealityActivityPanelProps {

    activity:
        RealityActivityViewModel;

}


export function RealityActivityPanel({

    activity,

}: RealityActivityPanelProps) {

    const active =
        activity.active;


    return (

        <article
            className="reality-panel"
            style={{
                minWidth: 0,

                padding:
                    "14px 16px",

                boxSizing:
                    "border-box",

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
                            margin:
                                "4px 0 0",

                            fontSize:
                                "13px",

                            fontWeight:
                                500,
                        }}
                    >
                        Runtime Activity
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

                    {activity.state}

                </div>

            </header>


            <div
                style={{
                    marginTop:
                        "12px",

                    display:
                        "flex",

                    alignItems:
                        "center",

                    justifyContent:
                        "space-between",

                    gap:
                        "12px",
                }}
            >

                <div
                    style={{
                        minWidth:
                            0,

                        fontSize:
                            "11px",

                        color:
                            "rgba(255,255,255,0.62)",

                        overflow:
                            "hidden",

                        textOverflow:
                            "ellipsis",

                        whiteSpace:
                            "nowrap",
                    }}
                >
                    {activity.workflow || "No active workflow"}
                </div>


                <div
                    style={{
                        flexShrink:
                            0,

                        fontFamily:
                            "ui-monospace, SFMono-Regular, Consolas, monospace",

                        fontSize:
                            "9px",

                        color:
                            "rgba(255,255,255,0.28)",
                    }}
                >
                    {Math.round(activity.intensity * 100)}%
                </div>

            </div>


            <div
                style={{
                    marginTop:
                        "10px",

                    height:
                        "2px",

                    borderRadius:
                        "999px",

                    background:
                        "rgba(255,255,255,0.06)",

                    overflow:
                        "hidden",
                }}
            >

                <div
                    style={{
                        width:
                            `${Math.round(
                                activity.intensity * 100
                            )}%`,

                        height:
                            "100%",

                        borderRadius:
                            "999px",

                        background:
                            "rgba(120,180,255,0.42)",

                        transition:
                            "width 240ms ease",
                    }}
                />

            </div>

        </article>

    );

}