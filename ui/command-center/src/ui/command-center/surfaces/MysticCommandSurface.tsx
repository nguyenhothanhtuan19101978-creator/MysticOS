/**
 * MysticOS Command Surface
 *
 * MCK-UI-REALITY-007.2
 * MCK-UI-REALITY-007.3
 * MCK-UI-REALITY-007.4
 * MCK-UI-REALITY-008
 * MCK-UI-REALITY-009.3
 * MCK-UI-REALITY-009.4
 *
 * Responsibilities:
 *
 * - compose command reality surfaces
 * - display runtime state
 * - display presence
 * - display reality health
 * - display command interaction
 * - display command history
 * - display evidence timeline
 *
 * MUST NOT contain:
 * - runtime execution logic
 * - constitution evaluation
 * - persistence logic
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
    CommandActionPanel
}
from "./CommandActionPanel";


import {
    RealityHealthPanel
}
from "./RealityHealthPanel";


import {
    CommandHistoryPanel
}
from "./CommandHistoryPanel";


import {
    CommandEvidenceTimelinePanel
}
from "./CommandEvidenceTimelinePanel";



import {
    mapCommandHistory
}
from "./CommandHistoryMapper";


import {
    mapCommandEvidence
}
from "./CommandEvidenceMapper";



import type {
    CommandFeedback
}
from "./CommandFeedbackContract";


import {
    GovernanceEvidencePanel
}
from "./GovernanceEvidencePanel";


import {
    mapGovernanceEvidence
}
from "./GovernanceEvidenceMapper";

import {
    ConstitutionDecisionPanel
}
from "./ConstitutionDecisionPanel";


import {
    mapConstitutionDecision
}
from "./ConstitutionDecisionMapper";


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

    return (

        <section

            className="mystic-command-surface"

        >



            <header>


                <h1>

                    Mystic Command Surface

                </h1>



                <p>

                    Living Runtime Interaction Layer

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


               <ConstitutionDecisionPanel

    decision={
        constitutionDecision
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



            </div>



        </section>

    );

}
