export class SpatialViewportController {
  resize() {
    return {
      width: window.innerWidth,

      height: window.innerHeight,

      timestamp: Date.now(),
    };
  }
}
