/**
 * MysticOS Living Evidence Stream
 *
 * MCK-UI-REALITY-009.4
 *
 * Visual evidence surface for
 * command runtime feedback.
 */

import {
    useState,
} from "react";


import type {
    CommandEvidenceItem,
} from "./CommandEvidenceMapper";


interface Props {

    evidence:
        CommandEvidenceItem[];

}


export function CommandEvidenceTimelinePanel({

    evidence,

}: Props) {

    const [
        selectedId,
        setSelectedId,
    ] = useState<string | null>(null);


    const safeEvidence =
        Array.isArray(evidence)
            ? evidence
            : [];


    const selectedEvidence =
        safeEvidence.find(
            item =>
                item.id === selectedId
        );


    const latestEvidence =
        safeEvidence.length > 0
            ? safeEvidence[
                safeEvidence.length - 1
            ]
            : undefined;


    return (

        <section
            style={{
                width: "100%",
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

                fontFamily:
                    "Inter, ui-sans-serif, system-ui, sans-serif",

                overflow:
                    "hidden",
            }}
        >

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
                        "10px",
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
                        Evidence
                    </div>


                    <div
                        style={{
                            marginTop:
                                "3px",

                            fontSize:
                                "13px",

                            fontWeight:
                                500,
                        }}
                    >
                        Living Runtime Evidence
                    </div>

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
                        safeEvidence.length
                    }

                </div>

            </header>


            {
                safeEvidence.length === 0

                ?

                (

                    <div
                        style={{
                            padding:
                                "12px 0",

                            fontSize:
                                "11px",

                            color:
                                "rgba(255,255,255,0.32)",
                        }}
                    >
                        Awaiting runtime evidence
                    </div>

                )

                :

                (

                    <div
                        style={{
                            display:
                                "flex",

                            flexDirection:
                                "column",

                            gap:
                                "5px",
                        }}
                    >

                        {
                            safeEvidence
                                .slice()
                                .reverse()
                                .slice(0, 5)
                                .map(
                                    item => (

                                        <EvidenceRow
                                            key={
                                                item.id
                                            }

                                            item={
                                                item
                                            }

                                            selected={
                                                item.id ===
                                                selectedId
                                            }

                                            onSelect={() =>
                                                setSelectedId(
                                                    current =>
                                                        current ===
                                                        item.id
                                                            ? null
                                                            : item.id
                                                )
                                            }
                                        />

                                    )
                                )
                        }

                    </div>

                )
            }


            {
                selectedEvidence && (

                    <EvidenceDetail
                        item={
                            selectedEvidence
                        }

                        onClose={() =>
                            setSelectedId(null)
                        }
                    />

                )
            }

        </section>

    );

}


interface EvidenceRowProps {

    item:
        CommandEvidenceItem;

    selected:
        boolean;

    onSelect:
        () => void;

}


function EvidenceRow({

    item,

    selected,

    onSelect,

}: EvidenceRowProps) {

    const success =
        item.status === "SUCCESS";


    return (

        <button
            type="button"

            onClick={
                onSelect
            }

            style={{
                width:
                    "100%",

                display:
                    "grid",

                gridTemplateColumns:
                    "8px minmax(0,1fr) auto",

                alignItems:
                    "center",

                gap:
                    "9px",

                padding:
                    "8px 9px",

                border:
                    selected
                        ? "1px solid rgba(120,180,255,0.18)"
                        : "1px solid transparent",

                borderRadius:
                    "8px",

                background:
                    selected
                        ? "rgba(90,150,255,0.08)"
                        : "rgba(255,255,255,0.018)",

                color:
                    "rgba(255,255,255,0.82)",

                textAlign:
                    "left",

                cursor:
                    "pointer",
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
                        success
                            ? "rgba(100,220,160,0.9)"
                            : "rgba(255,190,90,0.9)",
                }}
            />


            <span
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
                }}
            >
                {
                    item.action
                }
            </span>


            <span
                style={{
                    fontSize:
                        "9px",

                    color:
                        "rgba(255,255,255,0.32)",

                    whiteSpace:
                        "nowrap",
                }}
            >
                {
                    item.relativeLabel ||
                    item.timestamp ||
                    "--"
                }
            </span>

        </button>

    );

}


function EvidenceDetail({

    item,

    onClose,

}: {

    item:
        CommandEvidenceItem;

    onClose:
        () => void;

}) {

    return (

        <div
            style={{
                marginTop:
                    "10px",

                padding:
                    "12px",

                borderTop:
                    "1px solid rgba(255,255,255,0.06)",
            }}
        >

            <div
                style={{
                    display:
                        "flex",

                    justifyContent:
                        "space-between",

                    alignItems:
                        "center",

                    gap:
                        "10px",
                }}
            >

                <div
                    style={{
                        fontSize:
                            "11px",

                        fontWeight:
                            500,
                    }}
                >
                    {
                        item.action
                    }
                </div>


                <button
                    type="button"

                    onClick={
                        onClose
                    }

                    style={{
                        border:
                            "none",

                        background:
                            "transparent",

                        color:
                            "rgba(255,255,255,0.35)",

                        cursor:
                            "pointer",

                        fontSize:
                            "10px",
                    }}
                >
                    Close
                </button>

            </div>


            <div
                style={{
                    display:
                        "grid",

                    gridTemplateColumns:
                        "1fr 1fr",

                    gap:
                        "8px",

                    marginTop:
                        "10px",
                }}
            >

                <DetailField
                    label="Status"
                    value={
                        item.status ||
                        "--"
                    }
                />

                <DetailField
                    label="Source"
                    value={
                        item.source ||
                        "--"
                    }
                />

            </div>


            <div
                style={{
                    marginTop:
                        "10px",
                }}
            >

                <div
                    style={{
                        fontSize:
                            "9px",

                        letterSpacing:
                            "0.1em",

                        textTransform:
                            "uppercase",

                        color:
                            "rgba(255,255,255,0.3)",
                    }}
                >
                    Runtime message
                </div>


                <div
                    style={{
                        marginTop:
                            "5px",

                        fontSize:
                            "11px",

                        lineHeight:
                            1.5,

                        color:
                            "rgba(255,255,255,0.58)",
                    }}
                >
                    {
                        item.message ||
                        "No runtime message."
                    }
                </div>

            </div>


            <div
                style={{
                    marginTop:
                        "9px",

                    fontSize:
                        "9px",

                    color:
                        "rgba(255,255,255,0.25)",
                }}
            >
                {
                    item.timestamp ||
                    "--"
                }
            </div>

        </div>

    );

}


function DetailField({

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
                padding:
                    "8px",

                borderRadius:
                    "6px",

                background:
                    "rgba(255,255,255,0.025)",
            }}
        >

            <div
                style={{
                    fontSize:
                        "8px",

                    letterSpacing:
                        "0.1em",

                    textTransform:
                        "uppercase",

                    color:
                        "rgba(255,255,255,0.28)",
                }}
            >
                {
                    label
                }
            </div>


            <div
                style={{
                    marginTop:
                        "3px",

                    fontSize:
                        "10px",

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
                {
                    value
                }
            </div>

        </div>

    );

}