/**
 * MysticOS Command Surface
 *
 * MCK-UI-REALITY-007.2
 * MCK-UI-REALITY-007.4
 * MCK-UI-REALITY-008
 *
 * Boundary:
 *
 * Runtime State
 *      |
 *      ?
 * Command Visualization
 *      |
 *      ?
 * Intelligence Observation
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







export function MysticCommandSurface(

{
    state

}: Props

){



const [
    commandFeedback,
    setCommandFeedback
]

=

useState<CommandFeedback[]>(

    state.commandFeedback

);






function handleCommandFeedback(

    feedback: CommandFeedback

){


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

const [
    memoryDashboardOpen,
    setMemoryDashboardOpen
] =

useState(false);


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







console.log(
    "?? MysticCommandSurface RENDER",
    commandFeedback
);






return (


<section

className="mystic-command-surface"

>


    <header
    style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "20px"
    }}
>

    <div>

        <h1>
            Mystic Command Surface
        </h1>

        <p>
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
            zIndex: 50,
            padding: "10px 16px",
            borderRadius: "8px",
            border: "1px solid rgba(255,255,255,0.25)",
            background: "rgba(10,18,35,0.95)",
            color: "white",
            cursor: "pointer",
            whiteSpace: "nowrap"
        }}
    >
        System Memory
    </button>

</header>




<div

className="command-surface-grid"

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

        <MemoryDashboard
            onClose={() =>
                setMemoryDashboardOpen(false)
            }
        />

    )
}

</section>


);


}
