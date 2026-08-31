import {
    MysticCommandSurface
} from "../../command-center/surfaces/MysticCommandSurface";

import {
    CouncilConsultationSurface
} from "../consultation/CouncilConsultationSurface";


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
                 * The spatial shell itself remains transparent
                 * to pointer hit testing.
                 *
                 * Interactive descendants explicitly opt in.
                 */
                pointerEvents: "none",
            }}
        >

            {/*
             * =====================================================
             * COMMAND SURFACE
             * =====================================================
             *
             * Existing command surface remains untouched.
             *
             * It does NOT receive pointer input.
             *
             * Reality / Canvas keeps its existing ownership.
             */}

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


            {/*
             * =====================================================
             * COUNCIL → BÍ CẢNH CONSULTATION
             * =====================================================
             *
             * This is the first real UI consumer of:
             *
             * ui/mystic-space/consultation/
             *
             * The outer spatial shell remains pointer-transparent.
             *
             * Only this consultation surface opts into interaction.
             *
             * Therefore:
             *
             * Reality Canvas
             *     ↓
             * camera / orbit / pointer
             *
             * Council Consultation
             *     ↓
             * input / button / keyboard
             *
             * coexist without changing the existing Reality
             * pointer architecture.
             */}

            <div
                data-council-consultation-layer="true"

                style={{
                    position: "absolute",

                    top: 24,
                    right: 24,

                    width: "min(720px, calc(100vw - 48px))",

                    maxHeight: "calc(100vh - 48px)",

                    overflowY: "auto",

                    boxSizing: "border-box",

                    zIndex: 30,

                    pointerEvents: "auto",
                }}
            >

                <CouncilConsultationSurface />

            </div>

        </div>

    );

}