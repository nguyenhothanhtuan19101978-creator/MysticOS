export class SpatialRouter {
  navigate(sceneId: string) {
    console.log(`Routing to ${sceneId}`);
  }
}

export const spatialRouter = new SpatialRouter();