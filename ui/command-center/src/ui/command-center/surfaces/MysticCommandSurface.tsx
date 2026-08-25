/**
 * MysticOS Command Surface
 *
 * Visualization / command controls.
 *
 * IMPORTANT:
 *
 * The command surface itself is NOT a pointer surface.
 * Only real controls are allowed to receive pointer input.
 */

import {
    useState
} from "react";


import {
    MemoryDashboard
} from "../memory/MemoryDashboard";


import {
    RealityStatusPanel
} from "./RealityStatusPanel";


import {
    PresencePanel
} from "./PresencePanel";


import {
    RealityHealthPanel
} from "./RealityHealthPanel";


import {
    CommandActionPanel
} from "./CommandActionPanel";


import {
    CommandHistoryPanel
} from "./CommandHistoryPanel";


import {
    CommandEvidenceTimelinePanel
} from "./CommandEvidenceTimelinePanel";


import {
    GovernanceEvidencePanel
} from "./GovernanceEvidencePanel";


import {
    ConstitutionDecisionPanel
} from "./ConstitutionDecisionPanel";


import {
    CommandIntelligencePanel
} from "./CommandIntelligencePanel";


import {
    mapCommandHistory
} from "./CommandHistoryMapper";


import {
    mapCommandEvidence
} from "./CommandEvidenceMapper";


import {
    mapGovernanceEvidence
} from "./GovernanceEvidenceMapper";


import {
    mapConstitutionDecision
} from "./ConstitutionDecisionMapper";


import {
    mapCommandIntelligence
} from "./CommandIntelligenceMapper";


import type {
    CommandFeedback
} from "./CommandFeedbackContract";


export interface MysticCommandSurfaceState {

    realityState: any;

    runtimeState: any;

    constitutionState: any;

    presence: any;

    realityHealth: any;

    commandFeedback: CommandFeedback[];

}


interface Props {

    state: MysticCommandSurfaceState;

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


    function handleCommandFeedback(
        feedback: CommandFeedback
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
                position: "relative",

                width: "100%",
                height: "100%",

                minWidth: 0,
                minHeight: 0,

                boxSizing: "border-box",

                overflow: "hidden",

                pointerEvents: "none"
            }}
        >

            <header
                style={{
                    position: "relative",

                    display: "flex",

                    alignItems: "center",

                    justifyContent:
                        "space-between",

                    gap: "20px",

                    padding:
                        "18px 22px",

                    boxSizing: "border-box",

                    pointerEvents: "none"
                }}
            >

                <div
                    style={{
                        pointerEvents: "none"
                    }}
                >

                    <h1
                        style={{
                            margin: 0
                        }}
                    >
                        Mystic Command Surface
                    </h1>

                    <p
                        style={{
                            margin:
                                "6px 0 0 0"
                        }}
                    >
                        Living Command Intelligence Layer
                    </p>

                </div>


                <button
                    type="button"

                    onClick={() =>
                        setMemoryDashboardOpen(true)
                    }

                    style={{
                        position: "relative",

                        zIndex: 100,

                        padding:
                            "10px 16px",

                        borderRadius:
                            "8px",

                        border:
                            "1px solid rgba(255,255,255,0.25)",

                        background:
                            "rgba(10,18,35,0.95)",

                        color: "white",

                        cursor: "pointer",

                        whiteSpace: "nowrap",

                        pointerEvents: "auto"
                    }}
                >
                    System Memory
                </button>

            </header>


            <div
                className="command-surface-grid"

                style={{
                    pointerEvents: "none",

                    width: "100%",

                    minWidth: 0,
                    minHeight: 0,

                    boxSizing: "border-box"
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
                    evidence={
                        commandEvidence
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
                memoryDashboardOpen && (

                    <div
                        style={{
                            position:
                                "absolute",

                            inset: 0,

                            zIndex: 200,

                            pointerEvents: "auto",

                            overflow: "auto"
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