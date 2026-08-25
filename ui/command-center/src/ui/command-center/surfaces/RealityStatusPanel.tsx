/**
 * MysticOS Reality Status Panel
 *
 * MCK-UI-REALITY-010
 *
 * Visualizes:
 *
 * Reality State
 * Runtime State
 * Constitution State
 * Observable Evidence Signals
 *
 * Boundary:
 *
 * Evidence → Reality Visualization
 *
 * IMPORTANT:
 *
 * Evidence does NOT mutate Reality.
 * Reality remains the source of truth.
 *
 * MUST NOT contain:
 * - runtime execution
 * - governance logic
 * - persistence
 */

import type {
    RealityEvidenceSignal,
} from "./RealityEvidenceMapper";


interface RealityStatusPanelProps {

    realityState:
        unknown;

    realityEvidence:
        RealityEvidenceSignal[];

    runtimeState:
        unknown;

    constitutionState:
        unknown;

}


export function RealityStatusPanel({

    realityState,

    realityEvidence,

    runtimeState,

    constitutionState,

}: RealityStatusPanelProps) {


    const latestEvidence =
        realityEvidence.length > 0
            ? realityEvidence[
                realityEvidence.length - 1
            ]
            : undefined;


    const activeEvidenceCount =
        realityEvidence.filter(

            signal =>
                signal.state === "ACTIVE"

        ).length;


    const successEvidenceCount =
        realityEvidence.filter(

            signal =>
                signal.state === "SUCCESS"

        ).length;


    return (

        <article

            className="reality-panel"

            style={{
                width:
                    "100%",

                minWidth:
                    0,

                boxSizing:
                    "border-box",

                padding:
                    "14px 16px",

                border:
                    "1px solid rgba(255,255,255,0.07)",

                borderRadius:
                    "12px",

                background:
                    "rgba(255,255,255,0.025)",

                color:
                    "rgba(255,255,255,0.88)",

                fontFamily:
                    "Inter, ui-sans-serif, system-ui, sans-serif",

                overflow:
                    "hidden",
            }}

        >

            {/* ==================================================
                REALITY HEADER
               ================================================== */}

            <header

                style={{
                    display:
                        "flex",

                    alignItems:
                        "center",

                    justifyContent:
                        "space-between",

                    gap:
                        "12px",

                    marginBottom:
                        "14px",
                }}

            >

                <div>

                    <div

                        style={{
                            fontSize:
                                "9px",

                            letterSpacing:
                                "0.14em",

                            textTransform:
                                "uppercase",

                            color:
                                "rgba(255,255,255,0.35)",
                        }}

                    >

                        Reality

                    </div>


                    <h2

                        style={{
                            margin:
                                "4px 0 0",

                            fontSize:
                                "15px",

                            fontWeight:
                                500,

                            letterSpacing:
                                "-0.01em",
                        }}

                    >

                        MYSTIC REALITY

                    </h2>

                </div>


                <div

                    style={{
                        display:
                            "flex",

                        alignItems:
                            "center",

                        gap:
                            "6px",

                        fontSize:
                            "9px",

                        letterSpacing:
                            "0.08em",

                        color:
                            "rgba(255,255,255,0.38)",
                    }}

                >

                    <span

                        style={{
                            width:
                                "6px",

                            height:
                                "6px",

                            borderRadius:
                                "50%",

                            background:
                                latestEvidence

                                    ? "rgba(100,220,160,0.9)"

                                    : "rgba(255,255,255,0.2)",
                        }}

                    />

                    {

                        latestEvidence

                            ? "OBSERVED"

                            : "QUIET"

                    }

                </div>

            </header>



            {/* ==================================================
                REALITY STATE
               ================================================== */}

            <div

                style={{
                    display:
                        "grid",

                    gridTemplateColumns:
                        "repeat(3, minmax(0, 1fr))",

                    gap:
                        "8px",
                }}

            >

                <StateField

                    label="State"

                    value={
                        (realityState as any)?.status
                        ??
                        "UNKNOWN"
                    }

                />


                <StateField

                    label="Constitution"

                    value={
                        (constitutionState as any)?.status
                        ??
                        "UNKNOWN"
                    }

                />


                <StateField

                    label="Runtime"

                    value={
                        (runtimeState as any)?.status
                        ??
                        "UNKNOWN"
                    }

                />

            </div>



            {/* ==================================================
                EVIDENCE PRESENCE
               ================================================== */}

            <section

                style={{
                    marginTop:
                        "14px",

                    padding:
                        "11px 12px",

                    border:
                        "1px solid rgba(255,255,255,0.06)",

                    borderRadius:
                        "9px",

                    background:
                        "rgba(255,255,255,0.018)",
                }}

            >

                <div

                    style={{
                        display:
                            "flex",

                        alignItems:
                            "center",

                        justifyContent:
                            "space-between",

                        gap:
                            "10px",
                    }}

                >

                    <div>

                        <div

                            style={{
                                fontSize:
                                    "9px",

                                letterSpacing:
                                    "0.12em",

                                textTransform:
                                    "uppercase",

                                color:
                                    "rgba(255,255,255,0.32)",
                            }}

                        >

                            Observable Reality

                        </div>


                        <div

                            style={{
                                marginTop:
                                    "4px",

                                fontSize:
                                    "12px",

                                color:
                                    "rgba(255,255,255,0.68)",
                            }}

                        >

                            Evidence signals

                        </div>

                    </div>


                    <div

                        style={{
                            display:
                                "flex",

                            alignItems:
                                "center",

                            gap:
                                "10px",

                            fontSize:
                                "9px",

                            color:
                                "rgba(255,255,255,0.36)",
                        }}

                    >

                        <span>

                            {realityEvidence.length}
                            {" "}
                            total

                        </span>

                        <span>

                            {activeEvidenceCount}
                            {" "}
                            active

                        </span>

                        <span>

                            {successEvidenceCount}
                            {" "}
                            success

                        </span>

                    </div>

                </div>



                {/* ==================================================
                    LATEST REALITY SIGNAL
                   ================================================== */}

                {

                    latestEvidence ? (

                        <div

                            style={{
                                marginTop:
                                    "10px",

                                padding:
                                    "10px",

                                borderRadius:
                                    "8px",

                                background:
                                    "rgba(90,150,255,0.055)",

                                border:
                                    "1px solid rgba(120,180,255,0.10)",
                            }}

                        >

                            <div

                                style={{
                                    display:
                                        "flex",

                                    alignItems:
                                        "center",

                                    justifyContent:
                                        "space-between",

                                    gap:
                                        "10px",
                                }}

                            >

                                <div

                                    style={{
                                        minWidth:
                                            0,

                                        overflow:
                                            "hidden",

                                        textOverflow:
                                            "ellipsis",

                                        whiteSpace:
                                            "nowrap",

                                        fontSize:
                                            "11px",

                                        fontWeight:
                                            500,

                                        color:
                                            "rgba(255,255,255,0.80)",
                                    }}

                                >

                                    {latestEvidence.action}

                                </div>


                                <EvidenceStateBadge

                                    state={
                                        latestEvidence.state
                                    }

                                />

                            </div>


                            <div

                                style={{
                                    marginTop:
                                        "6px",

                                    fontSize:
                                        "10px",

                                    lineHeight:
                                        1.45,

                                    color:
                                        "rgba(255,255,255,0.42)",
                                }}

                            >

                                {latestEvidence.message}

                            </div>


                            <div

                                style={{
                                    display:
                                        "flex",

                                    justifyContent:
                                        "space-between",

                                    gap:
                                        "10px",

                                    marginTop:
                                        "7px",

                                    fontSize:
                                        "9px",

                                    color:
                                        "rgba(255,255,255,0.25)",
                                }}

                            >

                                <span>

                                    {latestEvidence.source}

                                </span>


                                <span>

                                    {latestEvidence.timestamp}

                                </span>

                            </div>

                        </div>

                    ) : (

                        <div

                            style={{
                                marginTop:
                                    "10px",

                                padding:
                                    "10px",

                                borderRadius:
                                    "8px",

                                background:
                                    "rgba(255,255,255,0.015)",

                                color:
                                    "rgba(255,255,255,0.28)",

                                fontSize:
                                    "10px",
                            }}

                        >

                            No observable evidence yet.

                        </div>

                    )

                }

            </section>

        </article>

    );

}


/* ================================================================
   State Field
   ================================================================ */

function StateField({

    label,

    value,

}: {

    label:
        string;

    value:
        string;

}) {

    return (

        <div

            style={{
                minWidth:
                    0,

                padding:
                    "9px 10px",

                borderRadius:
                    "8px",

                background:
                    "rgba(255,255,255,0.018)",

                border:
                    "1px solid rgba(255,255,255,0.05)",
            }}

        >

            <div

                style={{
                    fontSize:
                        "8px",

                    letterSpacing:
                        "0.10em",

                    textTransform:
                        "uppercase",

                    color:
                        "rgba(255,255,255,0.27)",
                }}

            >

                {label}

            </div>


            <div

                style={{
                    marginTop:
                        "4px",

                    overflow:
                        "hidden",

                    textOverflow:
                        "ellipsis",

                    whiteSpace:
                        "nowrap",

                    fontSize:
                        "10px",

                    color:
                        "rgba(255,255,255,0.62)",
                }}

            >

                {value}

            </div>

        </div>

    );

}


/* ================================================================
   Evidence State Badge
   ================================================================ */

function EvidenceStateBadge({

    state,

}: {

    state:
        RealityEvidenceSignal["state"];

}) {

    const isSuccess =
        state === "SUCCESS";


    const isFailed =
        state === "FAILED";


    const isDenied =
        state === "DENIED";


    const background =
        isSuccess
            ? "rgba(100,220,160,0.10)"
            : isFailed
                ? "rgba(255,100,100,0.10)"
                : isDenied
                    ? "rgba(255,190,90,0.10)"
                    : "rgba(120,180,255,0.10)";


    const border =
        isSuccess
            ? "rgba(100,220,160,0.16)"
            : isFailed
                ? "rgba(255,100,100,0.16)"
                : isDenied
                    ? "rgba(255,190,90,0.16)"
                    : "rgba(120,180,255,0.16)";


    return (

        <span

            style={{
                flexShrink:
                    0,

                padding:
                    "4px 7px",

                borderRadius:
                    "999px",

                background,

                border:
                    `1px solid ${border}`,

                fontSize:
                    "8px",

                letterSpacing:
                    "0.08em",

                color:
                    "rgba(255,255,255,0.52)",
            }}

        >

            {state}

        </span>

    );

}