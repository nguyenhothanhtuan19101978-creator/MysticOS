import {
    lazy,
    Suspense,
    useState,
} from "react";

const MysticOSExcelCenter = lazy(() =>
    import("../../../features/excel-center/MysticOSExcelCenter").then(module => ({
        default: module.MysticOSExcelCenter,
    }))
);


import {
    MemoryDashboard,
} from "../memory/MemoryDashboard";


import {
    EvidenceDashboard,
} from "../evidence/EvidenceDashboard";




import {
    CommandActionPanel,
} from "./CommandActionPanel";



import {
    ConstitutionDecisionPanel,
} from "./ConstitutionDecisionPanel";


import {
    CommandIntelligencePanel,
} from "./CommandIntelligencePanel";





import {
    mapCommandEvidence,
} from "./CommandEvidenceMapper";


import {
    mapEvidenceToRealitySignal,
} from "./RealityEvidenceMapper";





import {
    mapConstitutionDecision,
} from "./ConstitutionDecisionMapper";


import {
    mapCommandIntelligence,
} from "./CommandIntelligenceMapper";


import type {
    CommandFeedback,
} from "./CommandFeedbackContract";


export interface MysticCommandSurfaceState {

    realityState:
        unknown;

    runtimeState:
        unknown;

    constitutionState:
        unknown;

    presence:
        unknown;

    realityHealth:
        unknown;

    commandFeedback:
        CommandFeedback[];

}


interface Props {

    state:
        MysticCommandSurfaceState;

}


export function MysticCommandSurface({

    state,

}: Props) {


    const [

        commandFeedback,

        setCommandFeedback,

    ] = useState<CommandFeedback[]>(

        state.commandFeedback

    );


    const [

        memoryDashboardOpen,

        setMemoryDashboardOpen,

    ] = useState(false);


    const [

        evidenceSpaceOpen,

        setEvidenceSpaceOpen,

    ] = useState(false);

    const [
        excelCenterOpen,
        setExcelCenterOpen,
    ] = useState(false);



    function handleCommandFeedback(

        feedback:
            CommandFeedback

    ) {

        setCommandFeedback(

            current => [

                ...current,

                feedback,

            ]

        );

    }



    /*
     * ------------------------------------------------------------
     * Command-derived observation layers
     * ------------------------------------------------------------
     */




    const commandEvidence =

        mapCommandEvidence(

            commandFeedback

        );


    /*
     * Evidence is projected into Reality as
     * an observation signal only.
     *
     * It does NOT mutate Reality State.
     */

    //const realityEvidence =

        mapEvidenceToRealitySignal(

            commandEvidence

        );




    const constitutionDecision =

        mapConstitutionDecision(

            commandFeedback

        );


    const intelligence =

        mapCommandIntelligence(

            commandFeedback

        );



    return (

        <section

            className="mystic-command-surface"

            data-command-surface="true"

            style={{
                position:
                    "relative",

                width:
                    "100%",

                height:
                    "100%",

                minWidth:
                    0,

                minHeight:
                    0,

                boxSizing:
                    "border-box",

                overflow:
                    "hidden",

                pointerEvents:
                    "none",
            }}

        >


            {/* ==================================================
                HEADER
               ================================================== */}

            <header

                style={{
                    position:
                        "relative",

                    display:
                        "flex",

                    alignItems:
                        "center",

                    justifyContent:
                        "space-between",

                    gap:
                        "20px",

                    padding:
                        "18px 22px",

                    boxSizing:
                        "border-box",

                    pointerEvents:
                        "none",
                }}

            >

                <div>

                    <div

                        style={{
                            fontSize:
                                "10px",

                            letterSpacing:
                                "0.16em",

                            textTransform:
                                "uppercase",

                            color:
                                "rgba(255,255,255,0.38)",
                        }}

                    >

                        MYSTICOS

                    </div>


                    <div

                        style={{
                            marginTop:
                                "4px",

                            fontSize:
                                "21px",

                            fontWeight:
                                600,

                            letterSpacing:
                                "-0.02em",

                            color:
                                "rgba(255,255,255,0.88)",
                        }}

                    >

                        Living Command Surface

                    </div>

                </div>



                <div

                    style={{
                        display:
                            "flex",

                        alignItems:
                            "center",

                        gap:
                            "8px",

                        pointerEvents:
                            "auto",
                    }}

                >

                    {/* System Memory */}

                    <button

                        type="button"

                        onClick={() =>
                            setMemoryDashboardOpen(true)
                        }

                        style={{
                            border:
                                "1px solid rgba(255,255,255,0.10)",

                            borderRadius:
                                "8px",

                            padding:
                                "7px 11px",

                            background:
                                "rgba(255,255,255,0.035)",

                            color:
                                "rgba(255,255,255,0.68)",

                            cursor:
                                "pointer",

                            fontSize:
                                "11px",
                        }}

                    >

                        System Memory

                    </button>



                    {/* Excel Center */}
                    <button
                        type="button"
                        onClick={() => setExcelCenterOpen(true)}
                        style={{
                            border: "1px solid rgba(184,213,255,0.28)",
                            borderRadius: "8px",
                            padding: "7px 11px",
                            background: "rgba(184,213,255,0.10)",
                            color: "rgba(220,235,255,0.92)",
                            cursor: "pointer",
                            fontSize: "11px",
                            pointerEvents: "auto",
                        }}
                    >
                        Excel Center
                    </button>

                    {/* Evidence */}

                    <button

                        type="button"

                        onClick={() =>
                            setEvidenceSpaceOpen(true)
                        }

                        style={{
                            display:
                                "inline-flex",

                            alignItems:
                                "center",

                            gap:
                                "7px",

                            border:
                                "1px solid rgba(255,255,255,0.10)",

                            borderRadius:
                                "8px",

                            padding:
                                "7px 11px",

                            background:
                                "rgba(255,255,255,0.035)",

                            color:
                                "rgba(255,255,255,0.68)",

                            cursor:
                                "pointer",

                            fontSize:
                                "11px",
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

                                    commandEvidence.length > 0

                                        ? "rgba(100,220,160,0.9)"

                                        : "rgba(255,255,255,0.25)",
                            }}

                        />

                        Evidence


                        {

                            commandEvidence.length > 0 && (

                                <span

                                    style={{
                                        opacity:
                                            0.45,
                                    }}

                                >

                                    {
                                        commandEvidence.length
                                    }

                                </span>

                            )

                        }

                    </button>

                </div>

            </header>



            {/* ==================================================
                SECONDARY INSPECTION GRID
               ================================================== */}

            <div

                className="command-surface-grid"

                style={{
                    position:
                        "absolute",

                    top:
                        "78px",

                    left:
                        "18px",

                    width:
                        "320px",

                    maxWidth:
                        "calc(100% - 36px)",

                    maxHeight:
                        "none",

                    overflow:
                        "visible",

                    display:
                        "flex",

                    flexDirection:
                        "column",

                    gap:
                        "10px",

                    boxSizing:
                        "border-box",

                    pointerEvents:
                        "auto",
                }}

            >

                {/* ------------------------------------------------
                   Reality Health
                   ------------------------------------------------

                <RealityHealthPanel

                    status="HEALTHY"

                    label="Reality Runtime"

                    message="Runtime operational"

                />/}



                {/* ------------------------------------------------
                   Command History
                   ------------------------------------------------

                <CommandHistoryPanel

                    history={
                        commandHistory
                    }

                />/}



                {/* ------------------------------------------------
                   Living Evidence
                   ------------------------------------------------ *

                <CommandEvidenceTimelinePanel

                    evidence={
                        commandEvidence
                    }

                />/}



                {/* ------------------------------------------------
                   Governance Evidence
                   ------------------------------------------------

                <GovernanceEvidencePanel

                    evidence={
                        governanceEvidence
                    }

                />/}



                {/* ------------------------------------------------
                   Constitution Decision
                   ------------------------------------------------ */}

                <ConstitutionDecisionPanel

                    decision={
                        constitutionDecision
                    }

                />



                {/* ------------------------------------------------
                   Intelligence
                   ------------------------------------------------ */}

                <CommandIntelligencePanel

                    insights={
                        intelligence
                    }

                />

            </div>



            {/* ==================================================
               PRIMARY COMMAND ACTION
               ================================================== */}

            <CommandActionPanel

                onCommandExecuted={
                    handleCommandFeedback
                }

            />



            {/* ==================================================
                EXCEL CENTER
               ================================================== */}
            {excelCenterOpen && (
                <Suspense
                    fallback={
                        <div
                            role="status"
                            aria-live="polite"
                            style={{
                                position: "absolute",
                                inset: 0,
                                zIndex: 500,
                                display: "grid",
                                placeItems: "center",
                                pointerEvents: "auto",
                                color: "rgba(220,235,255,0.92)",
                                background: "rgba(7, 10, 22, 0.97)",
                            }}
                        >
                            Loading Excel Center…
                        </div>
                    }
                >
                    <MysticOSExcelCenter onClose={() => setExcelCenterOpen(false)} />
                </Suspense>
            )}


            {/* ==================================================
                EVIDENCE SPACE
               ================================================== */}

            {

                evidenceSpaceOpen && (

                    <div

                        style={{
                            position:
                                "absolute",

                            inset:
                                0,

                            zIndex:
                                250,

                            pointerEvents:
                                "auto",
                        }}

                    >

                        <EvidenceDashboard

                            evidence={
                                commandEvidence
                            }

                            onClose={() =>
                                setEvidenceSpaceOpen(false)
                            }

                        />

                    </div>

                )

            }



            {/* ==================================================
                MEMORY SPACE
               ================================================== */}

            {

                memoryDashboardOpen && (

                    <div

                        style={{
                            position:
                                "absolute",

                            inset:
                                0,

                            zIndex:
                                300,

                            pointerEvents:
                                "auto",

                            overflow:
                                "hidden",
                        }}

                    >

                        <MemoryDashboard

                            onClose={() =>
                                setMemoryDashboardOpen(false)
                            }

                        />

                    </div>

                )

            }

        </section>

    );

}
