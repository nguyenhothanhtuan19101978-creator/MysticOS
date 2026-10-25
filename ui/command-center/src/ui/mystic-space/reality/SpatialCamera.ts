export interface SpatialCameraState {
  x: number;

  y: number;

  z: number;

  zoom: number;

  rotation: number;
}

export const defaultSpatialCamera: SpatialCameraState = {
  x: 0,

  y: 0,

  z: 800,

  zoom: 1,

  rotation: 0,
};

export class SpatialCamera {
  private state: SpatialCameraState;

  constructor(initial: SpatialCameraState = defaultSpatialCamera) {
    this.state = initial;
  }

  getState() {
    return this.state;
  }

  move(
    x: number,

    y: number,

    z: number,
  ) {
    this.state = {
      ...this.state,

      x,

      y,

      z,
    };
  }

  zoom(value: number) {
    this.state = {
      ...this.state,

      zoom: value,
    };
  }

  rotate(value: number) {
    this.state = {
      ...this.state,

      rotation: value,
    };
  }
}

export const mysticSpatialCamera = new SpatialCamera();
