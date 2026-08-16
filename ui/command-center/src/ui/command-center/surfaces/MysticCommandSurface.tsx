import "./mystic-command-surface.css";

import {
    getMysticCommandSurfaceState
} from "./MysticCommandSurfaceAdapter";

import { RealityStatusPanel } from "./RealityStatusPanel";
import { PresencePanel } from "./PresencePanel";
import { CommandActionPanel } from "./CommandActionPanel";
import {
    mapRealityHealth
}
from "./RealityHealthMapper";


import {
    RealityHealthPanel
}
from "./RealityHealthPanel";

import "./reality-health.css";

export function MysticCommandSurface() {

    const state =
        getMysticCommandSurfaceState();
        const health =
    mapRealityHealth(

        state.realityState,

        state.runtimeState,

        state.constitutionState

    );


    return (

        <section
            className="mystic-command-surface"
            data-reality="living-command"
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

<RealityStatusPanel />

<RealityHealthPanel />

<PresencePanel />

<CommandActionPanel />
            <CommandActionPanel />

        </section>

    );

}