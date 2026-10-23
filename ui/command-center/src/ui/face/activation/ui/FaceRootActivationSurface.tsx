import type {
    ReactNode
} from "react";

import {
    createFaceRootActivationRuntime
} from "../runtime/FaceRootActivationRuntimeFactory";

import "./FaceRootActivationSurface.css";


interface FaceRootActivationSurfaceProps {

    children:
        ReactNode;

}


export function FaceRootActivationSurface(
    {
        children
    }: FaceRootActivationSurfaceProps
) {

    const activation =
        createFaceRootActivationRuntime(
            "mysticos-face-root-activation"
        );


    return (

        <div
            className="mysticos-face-root-activation"
            data-face-root-activation="active"
            data-face-shell-id={
                activation.shell.shellId
            }
            data-face-world-surface={
                activation.shell.worldSurface
            }
            data-face-world-primary={
                String(
                    activation.worldPrimary
                )
            }
            data-constitution-boundary={
                activation.constitutionBoundary
            }
        >

            {children}

        </div>

    );

}
