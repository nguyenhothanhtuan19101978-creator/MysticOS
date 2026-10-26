import {
    useState,
    type KeyboardEvent
} from "react";


export type TempleInteractiveControlState =
    | "IDLE"
    | "FOCUSED"
    | "ACTIVE";


export interface TempleInteractiveControlProps {

    controlId: string;

    label: string;

    onActivate?: (
        controlId: string
    ) => void;

}


export function TempleInteractiveControl({

    controlId,

    label,

    onActivate

}: TempleInteractiveControlProps) {

    const [
        state,
        setState
    ] =
        useState<TempleInteractiveControlState>(
            "IDLE"
        );


    const activate = () => {

        setState("ACTIVE");

        onActivate?.(controlId);

        window.dispatchEvent(
            new CustomEvent(
                "mysticos:temple-control",
                {
                    detail: {
                        controlId,
                        action: "ACTIVATE",
                        timestamp: Date.now()
                    }
                }
            )
        );

    };


    const handleKeyDown = (
        event: KeyboardEvent<HTMLButtonElement>
    ) => {

        if (
            event.key === "Enter" ||
            event.key === " "
        ) {

            event.preventDefault();

            activate();

        }

    };


    return (
        <button
            type="button"

            data-mysticos-control="true"

            data-control-id={controlId}

            data-control-state={state}

            onFocus={() =>
                setState("FOCUSED")
            }

            onBlur={() =>
                setState("IDLE")
            }

            onClick={activate}

            onKeyDown={handleKeyDown}

            style={{
                minWidth: "140px",
                minHeight: "44px",
                padding: "10px 16px",
                borderRadius: "10px",
                border:
                    state === "ACTIVE"
                        ? "1px solid rgba(180,210,255,0.9)"
                        : state === "FOCUSED"
                            ? "1px solid rgba(180,210,255,0.65)"
                            : "1px solid rgba(180,210,255,0.25)",
                background:
                    state === "ACTIVE"
                        ? "rgba(120,150,220,0.24)"
                        : "rgba(20,25,45,0.72)",
                color: "inherit",
                cursor: "pointer",
                transition:
                    "all 140ms ease"
            }}
        >
            {label}
        </button>
    );

}
