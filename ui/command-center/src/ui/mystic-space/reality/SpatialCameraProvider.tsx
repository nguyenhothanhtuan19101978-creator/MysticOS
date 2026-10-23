import type { ReactNode } from "react";
import { createContext } from "react";
import { spatialCameraRuntime } from "./SpatialCameraRuntime";

const CameraContext = createContext(spatialCameraRuntime);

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

export { CameraContext };