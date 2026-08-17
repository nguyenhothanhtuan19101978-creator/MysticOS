/**
 * MysticOS Command Surface
 *
 * MCK-UI-REALITY-007.2
 * MCK-UI-REALITY-007.4
 * MCK-UI-REALITY-008
 * MCK-UI-REALITY-009.4
 * MCK-UI-REALITY-009.5
 * MCK-UI-REALITY-009.6
 * MCK-UI-REALITY-010.1
 *
 * Boundary:
 *
 * Runtime State
 *      |
 *      ↓
 * Command Visualization
 *      |
 *      ↓
 * Intelligence Observation
 *
 *
 * MUST NOT contain:
 * - runtime execution
 * - governance decision
 * - persistence
 */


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


export function MysticCommandSurface(

    {
        state

    }: Props

){

    console.log(
        "MYSTIC COMMAND SURFACE MOUNTED"
    );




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









export function MysticCommandSurface(

    {
        state

    }: Props

){

    console.log(
        "MYSTIC COMMAND SURFACE RENDERED"
    );

    {
        state

    }:

    Props

){



    const commandHistory =


        mapCommandHistory(

            state.commandFeedback

        );





    const commandEvidence =


        mapCommandEvidence(

            state.commandFeedback

        );





    const governanceEvidence =


        mapGovernanceEvidence(

            state.commandFeedback

        );





    const constitutionDecision =


        mapConstitutionDecision(

            state.commandFeedback

        );





    const intelligence =


        mapCommandIntelligence(

            state.commandFeedback

        );







    return (


        <section

            className="mystic-command-surface"

        >



            <header>


                <h1>

                    Mystic Command Surface

                </h1>



                <p>

                    Living Command Intelligence Layer

                </p>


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


                    health={

                        state.realityHealth

                    }


                />







                <CommandActionPanel />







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



        </section>


    );


}