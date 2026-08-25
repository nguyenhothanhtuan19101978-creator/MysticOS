import type {
    ReactNode,
    FocusEvent,
    MouseEvent,
    PointerEvent
} from "react";

import {
    useState
} from "react";

import {
    templeInteractionLiveEventBridge
} from "../live-event/TempleInteractionLiveEventBridge";


type TempleRealSurfaceInteractionState =
    | "IDLE"
    | "FOCUSED"
    | "ACTIVE";


interface TempleRealSurfaceActivationProps {

    surfaceId: string;

    children: ReactNode;

}


export function TempleRealSurfaceActivation(
    {
        surfaceId,
        children
    }: TempleRealSurfaceActivationProps
) {

    const [
        interactionState,
        setInteractionState
    ] =
        useState<TempleRealSurfaceInteractionState>(
            "IDLE"
        );


    const emit =
        (
            type:
                | "CLICK"
                | "FOCUS"
                | "SELECT"
                | "COMMAND"
        ) => {

            templeInteractionLiveEventBridge.emit(
                surfaceId,
                type
            );

        };


    const handleFocus =
        (
            event: FocusEvent<HTMLDivElement>
        ) => {

            /*
             * Chỉ xử lý focus của chính surface.
             *
             * Focus của button/input bên trong không
             * được biến thành focus của toàn surface.
             */

            if (
                event.currentTarget !==
                event.target
            ) {
                return;
            }


            setInteractionState(
                "FOCUSED"
            );


            emit("FOCUS");

        };


    const handlePointerDown =
        (
            _event: PointerEvent<HTMLDivElement>
        ) => {

            setInteractionState(
                "ACTIVE"
            );

        };


    const handleClick =
        (
            _event: MouseEvent<HTMLDivElement>
        ) => {

            setInteractionState(
                "ACTIVE"
            );


            emit("CLICK");

        };


    return (

        <div

            data-mysticos-real-surface="true"

            data-surface-id={
                surfaceId
            }

            data-interaction-state={
                interactionState
            }

            tabIndex={0}

            onFocus={
                handleFocus
            }

            onPointerDown={
                handlePointerDown
            }

            onClick={
                handleClick
            }

            style={{

                /*
                 * IMPORTANT
                 *
                 * Đây KHÔNG phải fullscreen
                 * pointer-transparent wrapper.
                 *
                 * File này chỉ sửa lỗi build và
                 * giữ nguyên semantic interaction.
                 */

                position: "relative",

                width: "100%",

                height: "100%",

                outline:
                    interactionState === "FOCUSED"
                        ? "1px solid rgba(180,200,255,0.45)"
                        : "none",

                transition:
                    "outline 120ms ease"

            }}

        >

            {children}

        </div>

    );

}