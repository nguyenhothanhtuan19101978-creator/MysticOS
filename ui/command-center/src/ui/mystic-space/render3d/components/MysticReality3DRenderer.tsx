import {
    Canvas
} from "@react-three/fiber";

import {
    OrbitControls
} from "@react-three/drei";

import type {
    ReactNode
} from "react";

import {
    useRef
} from "react";

import type {
    OrbitControls as OrbitControlsImpl
} from "three-stdlib";


interface Props {

    children: ReactNode;

}


export function MysticReality3DRenderer({

    children

}: Props) {

    const controlsRef =
        useRef<OrbitControlsImpl | null>(null);


    return (

        <div

            data-reality-3d-surface="true"

            style={{

                position: "absolute",

                inset: 0,

                width: "100%",

                height: "100%",

                zIndex: 0,

                pointerEvents: "auto",

                overflow: "hidden"

            }}

        >

            <Canvas

                onCreated={({ gl }) => {

                    const canvas =
                        gl.domElement;

                    const context =
                        gl.getContext();

                    const debugExtension =
                        context.getExtension(
                            "WEBGL_debug_renderer_info"
                        );

                    const debugInfo = {

                        renderer:
                            debugExtension
                                ? context.getParameter(
                                    debugExtension.UNMASKED_RENDERER_WEBGL
                                )
                                : null,

                        vendor:
                            debugExtension
                                ? context.getParameter(
                                    debugExtension.UNMASKED_VENDOR_WEBGL
                                )
                                : null,

                        version:
                            context.getParameter(
                                context.VERSION
                            ),

                        shadingLanguageVersion:
                            context.getParameter(
                                context.SHADING_LANGUAGE_VERSION
                            ),

                        maxTextureSize:
                            context.getParameter(
                                context.MAX_TEXTURE_SIZE
                            ),

                        maxViewportDims:
                            context.getParameter(
                                context.MAX_VIEWPORT_DIMS
                            ),

                        antialias:
                            context.getContextAttributes()
                                ?.antialias,

                        powerPreference:
                            context.getContextAttributes()
                                ?.powerPreference,

                        isContextLost:
                            context.isContextLost()

                    };

                    console.log(
                        "=== REALITY WEBGL CONTEXT DIAGNOSTIC ===",
                        debugInfo
                    );

                    canvas.setAttribute(
                        "data-reality-3d-canvas",
                        "true"
                    );

                    canvas.setAttribute(
                        "data-reality-3d-ready",
                        "true"
                    );

                }}

                camera={{

                    position: [
                        0,
                        1.15,
                        8
                    ],

                    fov: 50,

                    near: 0.1,

                    far: 1000

                }}

                gl={{

                    alpha: false,

                    antialias: true

                }}

                style={{

                    position: "absolute",

                    inset: 0,

                    width: "100%",

                    height: "100%",

                    display: "block",

                    pointerEvents: "auto",

                    touchAction: "none",

                    cursor: "grab"

                }}

            >

                <color

                    attach="background"

                    args={[
                        "#050510"
                    ]}

                />


                <ambientLight

                    intensity={0.45}

                />


                {children}


                <OrbitControls

                    ref={controlsRef}

                    makeDefault

                    enableRotate={true}

                    enableZoom={true}

                    enablePan={true}

                    enableDamping={true}

                    dampingFactor={0.08}

                    rotateSpeed={0.8}

                    zoomSpeed={1}

                    panSpeed={0.8}

                    minDistance={3}

                    maxDistance={30}

                    target={[
                        0,
                        0,
                        0
                    ]}

                />

            </Canvas>

        </div>

    );

}