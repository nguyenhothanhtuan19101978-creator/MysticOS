interface MysticEyesCapturedInteraction {
  type: "CLICK" | "KEYBOARD";
  target: string;
  x: number;
  y: number;
  timestamp: string;
}

export class MysticEyesInteractionCapture {
  private events: MysticEyesCapturedInteraction[] = [];

  start() {
    window.addEventListener("click", (event: MouseEvent) => {
      this.events.push({
        type: "CLICK",
        target: event.target instanceof Element
          ? event.target.tagName
          : "UNKNOWN",
        x: event.clientX,
        y: event.clientY,
        timestamp: new Date().toISOString(),
      });
    });

    window.addEventListener("keydown", (event: KeyboardEvent) => {
      this.events.push({
        type: "KEYBOARD",
        target: event.key,
        x: 0,
        y: 0,
        timestamp: new Date().toISOString(),
      });
    });
  }

  capture() {
    return this.events;
  }
}