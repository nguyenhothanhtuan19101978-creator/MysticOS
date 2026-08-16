import "./mystic-command-surface.css";

import {
    getMysticCommandSurfaceState
} from "./MysticCommandSurfaceAdapter";

import { RealityStatusPanel } from "./RealityStatusPanel";
import { PresencePanel } from "./PresencePanel";
import { CommandActionPanel } from "./CommandActionPanel";


export function MysticCommandSurface() {

    const state =
        getMysticCommandSurfaceState();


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


            <CommandActionPanel />

        </section>

    );

}