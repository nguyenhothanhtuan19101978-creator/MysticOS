export interface CameraFocusTarget {
  id: string;

  position: {
    x: number;
    y: number;
    z: number;
  };

  priority: number;
}
