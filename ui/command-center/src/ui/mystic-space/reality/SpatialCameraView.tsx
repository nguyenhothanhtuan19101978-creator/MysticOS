import type { ReactNode } from "react";

import { mysticSpatialCamera } from "./SpatialCamera";

interface Props {
  children: ReactNode;
}

export function SpatialCameraView({ children }: Props) {
  const camera = mysticSpatialCamera.getState();

  return (
    <div
      data-spatial-camera="true"

      style={{
        position: "relative",

        width: "100%",

        height: "100%",

        transform: `

translate3d(
${-camera.x}px,
${-camera.y}px,
${-camera.z}px
)

scale(${camera.zoom})

rotateY(${camera.rotation}deg)

`,

        transformStyle: "preserve-3d",
      }}
    >
      {children}
    </div>
  );
}
