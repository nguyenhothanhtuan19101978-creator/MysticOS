export interface SpatialSceneState {
  sceneId: string;

  entities: number;

  presenceLayers: number;

  environmentReady: boolean;

  cameraReady: boolean;

  interactionReady: boolean;

  timestamp: number;
}
