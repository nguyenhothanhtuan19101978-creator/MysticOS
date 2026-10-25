export interface SpatialEntityRenderState {
  entityId: string;

  entityType: string;

  position: {
    x: number;

    y: number;

    z: number;
  };

  visible: boolean;

  timestamp: number;
}
