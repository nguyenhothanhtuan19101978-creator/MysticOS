/**
 * MysticOS Command Action
 *
 * Compact command interaction control.
 *
 * The command action is intentionally presented as a small
 * floating control rather than a dashboard panel.
 */

import {
    CommandRuntimeBridge
}
from "./CommandRuntimeBridge";


import type {
    CommandFeedback
}
from "./CommandFeedbackContract";


const bridge =
    new CommandRuntimeBridge();


interface CommandActionPanelProps {

    onCommandExecuted:
        (
            feedback: CommandFeedback
        ) => void;

}


export function CommandActionPanel({

    onCommandExecuted

}: CommandActionPanelProps) {


    function activateCommand() {

        const result =
            bridge.execute({

                id:
                    crypto.randomUUID(),

                action:
                    "RUNTIME_HEALTH_CHECK",

                source:
                    "COMMAND_SURFACE",

                createdAt:
                    Date.now()

            });


        onCommandExecuted(
            result
        );

    }


    return (

        <section

            aria-label="Command control"

            style={{

                position:
                    "absolute",

                right:
                    "24px",

                bottom:
                    "24px",

                zIndex:
                    50,

                display:
                    "flex",

                alignItems:
                    "center",

                gap:
                    "10px",

                padding:
                    "8px",

                borderRadius:
                    "12px",

                border:
                    "1px solid rgba(255,255,255,0.16)",

                background:
                    "rgba(8,14,26,0.78)",

                backdropFilter:
                    "blur(12px)",

                boxShadow:
                    "0 8px 30px rgba(0,0,0,0.28)",

                pointerEvents:
                    "auto"

            }}

        >

            <button

                type="button"

                onClick={
                    activateCommand
                }

                style={{

                    border:
                        "0",

                    borderRadius:
                        "8px",

                    padding:
                        "9px 14px",

                    background:
                        "rgba(255,255,255,0.10)",

                    color:
                        "rgba(255,255,255,0.92)",

                    fontSize:
                        "12px",

                    fontWeight:
                        600,

                    letterSpacing:
                        "0.04em",

                    cursor:
                        "pointer",

                    whiteSpace:
                        "nowrap"

                }}

            >

                Activate

            </button>

        </section>

    );

}