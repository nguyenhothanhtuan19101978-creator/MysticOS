import { spatialInteractionGateway } from "./SpatialInteractionGateway";

export function useSpatialInteraction() {
  function interact(
    objectId: string,

    type: any,

    payload?: unknown,
  ) {
    spatialInteractionGateway.dispatch({
      objectId,

      type,

      payload,
    });
  }

  return {
    interact,
  };
}
