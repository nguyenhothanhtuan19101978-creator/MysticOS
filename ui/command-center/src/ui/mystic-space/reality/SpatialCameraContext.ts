import { createContext, useContext } from "react";
import { spatialCameraRuntime } from "./SpatialCameraRuntime";

export const CameraContext = createContext(spatialCameraRuntime);

export function useCameraRuntime() {
  return useContext(CameraContext);
}