import type {
  TempleGestureEvent,
  TempleGestureCommand,
} from "./TempleGestureCommandContract";

class TempleGestureCommandLayer {
  translate(
    surfaceId: string,

    event: TempleGestureEvent,
  ): TempleGestureCommand {
    switch (event) {
      case "MOUSE_ENTER":
        return {
          surfaceId,

          command: "FOCUS",
        };

      case "CLICK":
        return {
          surfaceId,

          command: "OPEN",
        };

      case "KEY_ENTER":
        return {
          surfaceId,

          command: "OPEN",
        };

      case "SPACE":
        return {
          surfaceId,

          command: "SELECT",
        };

      case "MOUSE_LEAVE":
      // falls through
      default:
        return {
          surfaceId,

          command: "FOCUS",
        };
    }
  }
}

export const templeGestureCommandLayer = new TempleGestureCommandLayer();
