export class MysticOSCanvasSurfaceAdapter {
  attach(element: HTMLCanvasElement) {
    return {
      element,
      type: "canvas-surface",
      attached: true
    };
  }

  detach() {
    return {
      attached: false
    };
  }
}