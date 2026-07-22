import type { ScreenNodeType }
    from "../../perception/ScreenNode";

export interface VisionObject {

    id: string;

    type: ScreenNodeType;

    label: string;

    confidence: number;

    bounds?: {

        x: number;

        y: number;

        width: number;

        height: number;

    };

}