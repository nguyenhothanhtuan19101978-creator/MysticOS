import {
    useState,
} from "react";


import {
    MemoryDashboard,
} from "../memory/MemoryDashboard";


import {
    EvidenceDashboard,
} from "../evidence/EvidenceDashboard";


import {
    RealityStatusPanel,
} from "./RealityStatusPanel";


import {
    PresencePanel,
} from "./PresencePanel";


import {
    RealityHealthPanel,
} from "./RealityHealthPanel";


import {
    CommandActionPanel,
} from "./CommandActionPanel";


import {
    CommandHistoryPanel,
} from "./CommandHistoryPanel";


import {
    CommandEvidenceTimelinePanel,
} from "./CommandEvidenceTimelinePanel";


import {
    GovernanceEvidencePanel,
} from "./GovernanceEvidencePanel";


import {
    ConstitutionDecisionPanel,
} from "./ConstitutionDecisionPanel";


import {
    CommandIntelligencePanel,
} from "./CommandIntelligencePanel";


import {
    mapCommandHistory,
} from "./CommandHistoryMapper";


import {
    mapCommandEvidence,
} from "./CommandEvidenceMapper";


import {
    mapEvidenceToRealitySignal,
} from "./RealityEvidenceMapper";


import {
    mapGovernanceEvidence,
} from "./GovernanceEvidenceMapper";


import {
    mapConstitutionDecision,
} from "./ConstitutionDecisionMapper";


import {
    mapCommandIntelligence,
} from "./CommandIntelligenceMapper";


import type {
    CommandFeedback,
} from "./CommandFeedbackContract";

import {
    mapRealityPresence,
} from "./RealityPresenceMapper";

import {
    RealityActivityPanel,
} from "./RealityActivityPanel";


import {
    mapRealityActivity,
} from "./RealityActivityMapper";


export interface MysticCommandSurfaceState {

    realityState:
        any;

    runtimeState:
        any;

    constitutionState:
        any;

    presence:
        any;

    realityHealth:
        any;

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



    function handleCommandFeedback(

        feedback:
            CommandFeedback

    ) {

        setCommandFeedback(

            previous => [

                ...previous,

                feedback,

            ]

        );

    }



    /*
     * ------------------------------------------------------------
     * Command-derived observation layers
     * ------------------------------------------------------------
     */

    const commandHistory =

        mapCommandHistory(

            commandFeedback

        );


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

    const realityEvidence =

        mapEvidenceToRealitySignal(

            commandEvidence

        );


    const governanceEvidence =

        mapGovernanceEvidence(

            commandFeedback

        );


    const constitutionDecision =

        mapConstitutionDecision(

            commandFeedback

        );


    const intelligence =

        mapCommandIntelligence(

            commandFeedback

        );

    const realityPresence =
    mapRealityPresence(
        state.realityState
    );
    const realityActivity =
    mapRealityActivity(
        state.realityState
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
                LIVING COMMAND GRID
               ================================================== */}

            <div

                className="command-surface-grid"

                style={{
                    pointerEvents:
                        "none",

                    width:
                        "100%",

                    minWidth:
                        0,

                    minHeight:
                        0,

                    boxSizing:
                        "border-box",
                }}

            >


                {/* ------------------------------------------------
                   Reality
                   ------------------------------------------------ */}

                <RealityStatusPanel

                    realityState={
                        state.realityState
                    }

                    runtimeState={
                        state.runtimeState
                    }

                    constitutionState={
                        state.constitutionState
                    }

                    realityEvidence={
                        realityEvidence
                    }

                />



                {/* ------------------------------------------------
                   Presence
                   ------------------------------------------------ */}

                <PresencePanel

    presence={
        realityPresence
    }

/>
<RealityActivityPanel

    activity={
        realityActivity
    }

/>



                {/* ------------------------------------------------
                   Reality Health
                   ------------------------------------------------ */}

                <RealityHealthPanel

                    status="HEALTHY"

                    label="Reality Runtime"

                    message="Runtime operational"

                />



                {/* ------------------------------------------------
                   Command Action
                   ------------------------------------------------ */}

                <CommandActionPanel

                    onCommandExecuted={
                        handleCommandFeedback
                    }

                />



                {/* ------------------------------------------------
                   Command History
                   ------------------------------------------------ */}

                <CommandHistoryPanel

                    history={
                        commandHistory
                    }

                />



                {/* ------------------------------------------------
                   Living Evidence
                   ------------------------------------------------ */}

                <CommandEvidenceTimelinePanel

                    evidence={
                        commandEvidence
                    }

                />



                {/* ------------------------------------------------
                   Governance Evidence
                   ------------------------------------------------ */}

                <GovernanceEvidencePanel

                    evidence={
                        governanceEvidence
                    }

                />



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