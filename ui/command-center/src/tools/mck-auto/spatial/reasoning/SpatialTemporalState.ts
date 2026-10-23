export interface SpatialTemporalState {
  id: string;

  /**
   * Timestamp representing when this spatial state was captured.
   */
  timestamp: number;

  /**
   * Reference to originating spatial world snapshot.
   */
  worldSnapshotId: string;

  /**
   * Spatial entities existing in this state.
   */
  entities: SpatialTemporalEntity[];

  /**
   * Environmental metadata at this point in time.
   */
  environment: SpatialTemporalEnvironment;

  /**
   * Confidence score of this observation.
   */
  confidence: number;
}


export interface SpatialTemporalEntity {
  id: string;

  type: string;

  position?: SpatialPosition;

  attributes?: Record<string, unknown>;
}


export interface SpatialPosition {
  x: number;
  y: number;
  z?: number;

  region?: string;
}


export interface SpatialTemporalEnvironment {
  properties: Record<string, unknown>;

  conditions?: Record<string, unknown>;
}