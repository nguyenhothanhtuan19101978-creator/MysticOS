export interface MysticEyesSpatialElement {
  selector: string | undefined;
  x: number;
  y: number;
  width: number;
  height: number;
  visible: boolean;
  zIndex: string;
}

export class MysticEyesSpatialScanner {
  scan(): MysticEyesSpatialElement[] {
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-mysticos-layer]"),
    );

    return elements.map((element) => {
      const rect = element.getBoundingClientRect();
      const style = window.getComputedStyle(element);

      return {
        selector: element.dataset.mysticosLayer,
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
        visible: style.display !== "none" && style.visibility !== "hidden",
        zIndex: style.zIndex,
      };
    });
  }
}