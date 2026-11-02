import type { ReactNode } from "react";
import { CameraContext } from "./SpatialCameraContext";
import { spatialCameraRuntime } from "./SpatialCameraRuntime";

interface Props {
  children: ReactNode;
}

export function SpatialCameraProvider({ children }: Props) {
  return (
    <CameraContext.Provider value={spatialCameraRuntime}>
      {children}
    </CameraContext.Provider>
  );
}
