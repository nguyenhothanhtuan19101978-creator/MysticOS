import type { ReactNode } from "react";

import { SpatialCameraProvider } from "./SpatialCameraProvider";

import { SpatialPresenceLayer } from "./SpatialPresenceLayer";

import { SpatialRealitySceneComposerLayer } from "./SpatialRealitySceneComposerLayer";

interface Props {
  children: ReactNode;
}

export function LivingRealityRuntime({ children }: Props) {
  return (
    <SpatialCameraProvider>
      <SpatialPresenceLayer>
        <SpatialRealitySceneComposerLayer>
          {children}
        </SpatialRealitySceneComposerLayer>
      </SpatialPresenceLayer>
    </SpatialCameraProvider>
  );
}
