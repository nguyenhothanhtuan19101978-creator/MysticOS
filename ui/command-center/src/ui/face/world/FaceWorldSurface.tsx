import type {
    ReactNode
} from "react";

import "./FaceWorldSurface.css";


interface FaceWorldSurfaceProps {

    children:
        ReactNode;

}


export function FaceWorldSurface(
    {
        children
    }: FaceWorldSurfaceProps
) {

    return (

        <section
            className="face-world-surface"
            data-face-surface="WORLD"
            data-world-surface="LIVING_WORLD"
            data-constitution-boundary="preserved"
        >

            <div
                className="face-world-surface__runtime"
            >

                {children}

            </div>

        </section>

    );

}
