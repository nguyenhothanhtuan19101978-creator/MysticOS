import type {
    ReactNode
} from "react";


import {
    FacePresenceSurfaceProvider
} from "./FacePresenceSurfaceProvider";


import "./FacePresenceSurface.css";


interface FacePresenceSurfaceProps {

    children?: ReactNode;

}


export function FacePresenceSurface(
    {
        children
    }: FacePresenceSurfaceProps
) {

    const provider =
        new FacePresenceSurfaceProvider();


    const presence =
        provider.provide(

            "mysticos-face-root-runtime",

            "mysticos-presence-live",

            "OBSERVING",

            0.75

        );


    return (

        <section
            data-face-region="PRESENCE"
            data-surface-id={presence.surfaceId}
            data-presence-state={presence.state}
            data-presence-intensity={presence.intensity}
            className="mysticos-face-presence"
        >

            <div
                className="mysticos-face-presence-indicator"
                aria-hidden="true"
            />

            <div
                className="mysticos-face-presence-content"
            >

                <span
                    className="mysticos-face-presence-label"
                >
                    MYSTICOS PRESENCE
                </span>

                <span
                    className="mysticos-face-presence-state"
                >
                    {presence.state}
                </span>

            </div>


            {children}

        </section>

    );

}
