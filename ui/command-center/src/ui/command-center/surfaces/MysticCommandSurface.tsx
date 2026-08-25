
/**
 * MysticOS Command Surface
 *
 * Visualization / command controls.
 *
 * IMPORTANT:
 *
 * The command surface itself is NOT a pointer surface.
 * Only real controls are allowed to receive pointer input.
 *
 * Living Spaces:
 *
 * Command Surface
 *      ↓
 * Memory Space
 *      ↓
 * Evidence Space
 */

import {
    useState
}
from "react";


import {
    MemoryDashboard
}
from "../memory/MemoryDashboard";


import {
    EvidenceDashboard
}
from "../evidence/EvidenceDashboard";


import {
    RealityStatusPanel
}
from "./RealityStatusPanel";


import {
    PresencePanel
}
from "./PresencePanel";


import {
    RealityHealthPanel
}
from "./RealityHealthPanel";


import {
    CommandActionPanel
}
from "./CommandActionPanel";


import {
    CommandHistoryPanel
}
from "./CommandHistoryPanel";


import {
    CommandEvidenceTimelinePanel
}
from "./CommandEvidenceTimelinePanel";


import {
    GovernanceEvidencePanel
}
from "./GovernanceEvidencePanel";


import {
    ConstitutionDecisionPanel
}
from "./ConstitutionDecisionPanel";


import {
    CommandIntelligencePanel
}
from "./CommandIntelligencePanel";


import {
    mapCommandHistory
}
from "./CommandHistoryMapper";


import {
    mapCommandEvidence
}
from "./CommandEvidenceMapper";


import {
    mapGovernanceEvidence
}
from "./GovernanceEvidenceMapper";


import {
    mapConstitutionDecision
}
from "./ConstitutionDecisionMapper";


import {
    mapCommandIntelligence
}
from "./CommandIntelligenceMapper";


import type {
    CommandFeedback
}
from "./CommandFeedbackContract";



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

    state

}: Props) {


    const [

        commandFeedback,

        setCommandFeedback

    ] = useState<CommandFeedback[]>(

        state.commandFeedback

    );


    const [

        memoryDashboardOpen,

        setMemoryDashboardOpen

    ] = useState(false);


    const [

        evidenceSpaceOpen,

        setEvidenceSpaceOpen

    ] = useState(false);



    function handleCommandFeedback(

        feedback:
            CommandFeedback

    ) {

        setCommandFeedback(

            previous => [

                ...previous,

                feedback

            ]

        );

    }



    const commandHistory =

        mapCommandHistory(

            commandFeedback

        );



    const commandEvidence =

        mapCommandEvidence(

            commandFeedback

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
                    "none"
            }}
        >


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
                        "none"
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
                                "rgba(255,255,255,0.38)"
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
                                "rgba(255,255,255,0.88)"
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
                            "auto"
                    }}
                >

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
                                "11px"
                        }}
                    >
                        System Memory
                    </button>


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
                                "11px"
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

                                        : "rgba(255,255,255,0.25)"
                            }}
                        />

                        Evidence

                        {
                            commandEvidence.length > 0 && (

                                <span
                                    style={{
                                        opacity:
                                            0.45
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
                        "border-box"
                }}
            >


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

                />



                <PresencePanel

                    presence={
                        state.presence
                    }

                />



                <RealityHealthPanel

                    status="HEALTHY"

                    label="Reality Runtime"

                    message="Runtime operational"

                />



                <CommandActionPanel

                    onCommandExecuted={
                        handleCommandFeedback
                    }

                />



                <CommandHistoryPanel

                    history={
                        commandHistory
                    }

                />



                <CommandEvidenceTimelinePanel

                    count={
                        commandEvidence.length
                    }

                    onOpen={() =>
                        setEvidenceSpaceOpen(true)
                    }

                />



                <GovernanceEvidencePanel

                    evidence={
                        governanceEvidence
                    }

                />



                <ConstitutionDecisionPanel

                    decision={
                        constitutionDecision
                    }

                />



                <CommandIntelligencePanel

                    insights={
                        intelligence
                    }

                />

            </div>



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
                                "auto"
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
                                "hidden"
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

