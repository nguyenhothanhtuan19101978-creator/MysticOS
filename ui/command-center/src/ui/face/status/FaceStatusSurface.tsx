import type {
    ReactNode
} from "react";

import "./FaceStatusSurface.css";


interface FaceStatusSurfaceProps {

    children:
        ReactNode;

    state?:
        string;

}


export function FaceStatusSurface(
    {
        children,
        state = "UNKNOWN"
    }: FaceStatusSurfaceProps
) {

    return (

        <section
            className="mysticos-face-status"
            data-face-surface="status"
            data-status-state={state}
        >

            <div
                className="mysticos-face-status-label"
            >
                SYSTEM STATUS
            </div>

            <div
                className="mysticos-face-status-value"
            >
                {children}
            </div>

        </section>

    );

}
