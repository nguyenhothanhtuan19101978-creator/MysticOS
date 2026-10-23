export interface MysticOSExecutionFrame {
  frameId: string;
  [key: string]: unknown;
}

export interface MysticOSFrameExecutionBoundary {
  execute(frame: MysticOSExecutionFrame): unknown;
  reset(): void;
}