import type { ReactNode } from "react";

import { useEffect } from "react";

import { spatialRealitySceneComposer } from "./SpatialRealitySceneComposer";

interface Props {
  children: ReactNode;
}

export function SpatialRealitySceneComposerLayer({ children }: Props) {
  useEffect(() => {
    spatialRealitySceneComposer.activate();
  }, []);

  return (
    <div
      data-spatial-reality-scene="true"

      style={{
        position: "relative",

        width: "100%",

        height: "100%",

        transformStyle: "preserve-3d",
      }}
    >
      {children}
    </div>
  );
}
