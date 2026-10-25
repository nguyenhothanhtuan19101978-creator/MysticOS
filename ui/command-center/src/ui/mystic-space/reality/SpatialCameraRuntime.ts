export interface SpatialCameraState {
  x: number;

  y: number;

  z: number;

  zoom: number;

  target?: string;
}

export class SpatialCameraRuntime {
  private state: SpatialCameraState = {
    x: 0,

    y: 0,

    z: 800,

    zoom: 1,
  };

  getState() {
    return this.state;
  }

  focus(
    target: string,

    position?: Partial<SpatialCameraState>,
  ) {
    this.state = {
      ...this.state,

      ...position,

      target,
    };
  }

  move(position: Partial<SpatialCameraState>) {
    this.state = {
      ...this.state,

      ...position,
    };
  }
}

export const spatialCameraRuntime = new SpatialCameraRuntime();
