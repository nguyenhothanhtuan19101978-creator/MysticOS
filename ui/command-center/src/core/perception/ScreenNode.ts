export type ScreenNodeType =
    | "window"
    | "button"
    | "text"
    | "image"
    | "input"
    | "menu"
    | "unknown";

export interface ScreenNode {

    id: string;

    type: ScreenNodeType;

    label?: string;

    x?: number;

    y?: number;

    width?: number;

    height?: number;

}