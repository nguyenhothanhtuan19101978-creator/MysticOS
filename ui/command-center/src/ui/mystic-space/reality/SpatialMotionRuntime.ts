export interface SpatialMotionState {
  active: boolean;

  pulse: number;

  floatOffset: number;

  rotation: number;
}

export const defaultMotionState: SpatialMotionState = {
  active: true,

  pulse: 1,

  floatOffset: 0,

  rotation: 0,
};

export class SpatialMotionRuntime {
  private state: SpatialMotionState;

  constructor() {
    this.state = defaultMotionState;
  }

  getState() {
    return this.state;
  }

  update(time: number) {
    this.state = {
      ...this.state,

      pulse: 1 + Math.sin(time / 800) * 0.05,

      floatOffset: Math.sin(time / 1200) * 8,

      rotation: Math.sin(time / 2000) * 2,
    };
  }
}

export const mysticMotionRuntime = new SpatialMotionRuntime();
