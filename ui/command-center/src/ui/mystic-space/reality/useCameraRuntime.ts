import { useContext } from "react";
import { CameraContext } from "./SpatialCameraProvider";

export function useCameraRuntime() {
  return useContext(CameraContext);
}
