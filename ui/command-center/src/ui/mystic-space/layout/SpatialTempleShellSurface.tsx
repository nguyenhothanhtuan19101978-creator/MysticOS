import {
    MysticCommandSurface
} from "../../command-center/surfaces/MysticCommandSurface";


export function SpatialTempleShellSurface() {

    return (

        <div
            data-spatial-surface="command"
            style={{
                position: "absolute",

                inset: 0,

                width: "100%",
                height: "100%",

                boxSizing: "border-box",

                overflow: "hidden",

                zIndex: 20,

                /*
                 * DOM composition is transparent.
                 * Canvas keeps ownership of camera / pointer input.
                 */
                pointerEvents: "none",
            }}
        >

            <div
                data-command-surface-layer="true"
                style={{
                    position: "absolute",

                    inset: 0,

                    width: "100%",
                    height: "100%",

                    boxSizing: "border-box",

                    overflow: "hidden",

                    pointerEvents: "none",
                }}
            >

                <MysticCommandSurface
                    state={{
                        realityState: {
                            status: "ACTIVE"
                        },

                        runtimeState: {
                            status: "READY"
                        },

                        constitutionState: {
                            status: "ALLOWED"
                        },

                        presence: {
                            active: true
                        },

                        realityHealth: {
                            status: "HEALTHY"
                        },

                        commandFeedback: []
                    }}
                />

            </div>

        </div>

    );

}