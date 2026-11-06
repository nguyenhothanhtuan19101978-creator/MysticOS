
import { Canvas, addAfterEffect, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";

import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

interface Props {
  children: ReactNode;
}

/**
 * Observes the lifecycle of this specific WebGL renderer.
 *
 * addAfterEffect is global, so the renderer's own frame counter
 * is checked before publishing first-frame-rendered.
 */
function Reality3DReadinessObserver() {
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const canvas = gl.domElement;

    const surface = canvas.closest<HTMLElement>(
      '[data-reality-3d-surface="true"]',
    );

    if (!surface) return;

    let lastObservedFrame = gl.info.render.frame;
    let firstFrameRendered = false;
    let disposed = false;

    const updateReadiness = () => {
      if (disposed) return;

      const contextValid = !gl.getContext().isContextLost();

      if (!contextValid) {
        surface.removeAttribute("data-reality-3d-context-valid");
        surface.removeAttribute("data-reality-3d-frame-rendered");
        surface.removeAttribute("data-reality-3d-ready");
        return;
      }

      surface.setAttribute("data-reality-3d-context-valid", "true");

      if (firstFrameRendered) {
        surface.setAttribute(
          "data-reality-3d-frame-rendered",
          "true",
        );
      } else {
        surface.removeAttribute("data-reality-3d-frame-rendered");
      }

      const sceneMounted =
        surface.getAttribute("data-mystic-living-reality-scene") ===
        "mounted";

      if (firstFrameRendered && sceneMounted) {
        surface.setAttribute("data-reality-3d-ready", "true");
      } else {
        surface.removeAttribute("data-reality-3d-ready");
      }
    };

    const handleAfterRender = () => {
      if (disposed) return;

      if (gl.getContext().isContextLost()) {
        updateReadiness();
        return;
      }

      const currentFrame = gl.info.render.frame;

      if (currentFrame > lastObservedFrame) {
        lastObservedFrame = currentFrame;
        firstFrameRendered = true;
      }

      updateReadiness();
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();

      firstFrameRendered = false;
      lastObservedFrame = gl.info.render.frame;

      updateReadiness();
    };

    const handleContextRestored = () => {
      firstFrameRendered = false;
      lastObservedFrame = gl.info.render.frame;

      updateReadiness();

      // Request a new frame from this Canvas.
      invalidate();
    };

    canvas.addEventListener("webglcontextlost", handleContextLost);

    canvas.addEventListener(
      "webglcontextrestored",
      handleContextRestored,
    );

    updateReadiness();

    const unsubscribe = addAfterEffect(handleAfterRender);

    return () => {
      disposed = true;

      unsubscribe();

      canvas.removeEventListener(
        "webglcontextlost",
        handleContextLost,
      );

      canvas.removeEventListener(
        "webglcontextrestored",
        handleContextRestored,
      );

      surface.removeAttribute("data-reality-3d-context-valid");
      surface.removeAttribute("data-reality-3d-frame-rendered");
      surface.removeAttribute("data-reality-3d-ready");
    };
  }, [gl, invalidate]);

  return null;
}

export function MysticReality3DRenderer({ children }: Props) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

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
        overflow: "hidden",
      }}
    >
      <Canvas
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          const context = gl.getContext();

          const debugExtension = context.getExtension(
            "WEBGL_debug_renderer_info",
          );

          const debugInfo = {
            renderer: debugExtension
              ? context.getParameter(
                  debugExtension.UNMASKED_RENDERER_WEBGL,
                )
              : null,

            vendor: debugExtension
              ? context.getParameter(
                  debugExtension.UNMASKED_VENDOR_WEBGL,
                )
              : null,

            version: context.getParameter(context.VERSION),

            shadingLanguageVersion: context.getParameter(
              context.SHADING_LANGUAGE_VERSION,
            ),

            maxTextureSize: context.getParameter(
              context.MAX_TEXTURE_SIZE,
            ),

            maxViewportDims: context.getParameter(
              context.MAX_VIEWPORT_DIMS,
            ),

            antialias: context.getContextAttributes()?.antialias,

            powerPreference: context.getContextAttributes()?.powerPreference,

            isContextLost: context.isContextLost(),
          };

          console.log(
            "=== REALITY WEBGL CONTEXT DIAGNOSTIC ===",
            debugInfo,
          );

          canvas.setAttribute("data-reality-3d-canvas", "true");

          // Readiness is published by Reality3DReadinessObserver,
          // not by onCreated.
        }}
        camera={{
          position: [0, 1.15, 8],
          fov: 50,
          near: 0.1,
          far: 1000,
        }}
        gl={{
          alpha: false,
          antialias: true,
        }}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          display: "block",
          pointerEvents: "auto",
          touchAction: "none",
          cursor: "grab",
        }}
      >
        <Reality3DReadinessObserver />

        <color attach="background" args={["#050510"]} />

        <ambientLight intensity={0.45} />

        {children}

        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableRotate
          enableZoom
          enablePan
          enableDamping
          dampingFactor={0.08}
          rotateSpeed={0.8}
          zoomSpeed={1}
          panSpeed={0.8}
          minDistance={3}
          maxDistance={30}
          target={[0, 0, 0]}
        />
      </Canvas>
    </div>
  );
}
