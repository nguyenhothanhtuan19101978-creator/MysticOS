export class SpatialFocusController {
  focus(entityId: string) {
    return {
      entityId,

      focused: true,

      timestamp: Date.now(),
    };
  }
}
