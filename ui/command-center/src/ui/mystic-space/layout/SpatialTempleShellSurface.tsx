import {
    commandExperience
} from "../../../core/experience/command/CommandExperience";


import {
    TempleShell
} from "../../temple/components/TempleShell";


import {
    resolveMysticTempleVisualState
} from "../temple/shell/runtime/MysticTempleVisualState";


import {
    MysticTempleLivingScene
} from "../living-scene";


import {
    MysticCommandSurface
}
from "../../command-center/surfaces/MysticCommandSurface";



export function SpatialTempleShellSurface() {


    const temple =
        commandExperience.getCommandView();



    const visualState =
        resolveMysticTempleVisualState(
            temple.state
        );



    return (

        <div

            data-spatial-surface="temple-shell"

            style={{

                position: "absolute",

                left: "50%",

                top: "50%",

                width: "min(720px, 60vw)",

                height: "min(520px, 60vh)",

                transform:
                    "translate(-50%, -50%)",

                zIndex: 10,

                overflow: "hidden",

                pointerEvents: "auto",

                boxSizing: "border-box"

            }}

        >



            <TempleShell

                title={temple.title}

                state={temple.state}

                visualState={visualState}

            >



                <div

                    data-temple-sanctuary-content="true"

                    data-temple-reality-viewport="true"

                    style={{

                        position: "absolute",

                        inset: 0,

                        width: "100%",

                        height: "100%",

                        minWidth: 0,

                        minHeight: 0,

                        overflow: "hidden",

                        boxSizing: "border-box",

                        zIndex: 1,

                        isolation: "isolate",

                        transformStyle:
                            "preserve-3d"

                    }}

                >



                    <MysticTempleLivingScene />



                </div>





                <div

                    data-command-surface-layer="true"

                    style={{

                        position: "absolute",

                        inset: 0,

                        zIndex: 50,

                        pointerEvents: "auto",

                        overflow: "auto"

                    }}

                >



                    <MysticCommandSurface

                        state={

                            {

                                realityState:
                                    {
                                        status:
                                            "ACTIVE"
                                    },


                                runtimeState:
                                    {
                                        status:
                                            "READY"
                                    },


                                constitutionState:
                                    {
                                        status:
                                            "ALLOWED"
                                    },


                                presence:
                                    {
                                        active:
                                            true
                                    },


                                realityHealth:
                                    {
                                        status:
                                            "HEALTHY"
                                    },


                                commandFeedback:
                                    []

                            }

                        }

                    />



                </div>



            </TempleShell>



        </div>

    );

}