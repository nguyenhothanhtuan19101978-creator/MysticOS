import type {
    ReactNode
} from "react";

import {
    FaceIdentitySurfaceProvider
} from "../../../identity/FaceIdentitySurfaceProvider";

import {
    FacePresenceSurface
} from "../../../presence/FacePresenceSurface";

import {
    FaceStatusSurface
} from "../../../status/FaceStatusSurface";

import {
    FaceWorldSurface
} from "../../../world/FaceWorldSurface";

import {
    FaceVisualIntelligenceSurface
} from "../../../intelligence/ui/FaceVisualIntelligenceSurface";

import "./FaceVisualCompositionSurface.css";


interface FaceVisualCompositionSurfaceProps {
    children: ReactNode;
}


export function FaceVisualCompositionSurface(
    {
        children
    }: FaceVisualCompositionSurfaceProps
) {

    const identityProvider =
        new FaceIdentitySurfaceProvider();

    const identity =
    identityProvider.provide(
        "mysticos-face-root-runtime"
    );

    return (

        <main
            className="mysticos-face-composition"
            data-face-composition="mysticos-face-visual-composition"
            data-constitution-boundary="preserved"
        >

            <section
                className="mysticos-face-composition__identity"
                data-face-layer="IDENTITY"
            >

                <div className="mysticos-face-composition__brand">

                    <strong>
                        {identity.title}
                    </strong>

                    <span>
                        {identity.subtitle}
                    </span>

                </div>

            </section>


            <FaceWorldSurface>

                <div
                    className="mysticos-face-composition__world"
                    data-face-layer="WORLD"
                >
                    {children}
                </div>

            </FaceWorldSurface>


            <section
                className="mysticos-face-composition__presence"
                data-face-layer="PRESENCE"
            >

                <FacePresenceSurface />
                <FaceVisualIntelligenceSurface />

            </section>


            <section
                className="mysticos-face-composition__status"
                data-face-layer="STATUS"
            >

                <FaceStatusSurface>
    <span>
        SYSTEM STATUS
    </span>
</FaceStatusSurface>

            </section>

        </main>

    );

}
