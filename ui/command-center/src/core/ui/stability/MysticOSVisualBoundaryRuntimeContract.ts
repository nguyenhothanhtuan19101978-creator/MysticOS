export type MysticOSVisualLayer =
    | "reality"
    | "runtime"
    | "founder"
    | "temple";

export interface MysticOSVisualBoundaryRule {
    layer: MysticOSVisualLayer;
    zIndex: number;
    pointerEvents: "auto" | "none";
    isolated: boolean;
}

export interface MysticOSVisualBoundaryRuntimeContract {

    getRule(
        layer: MysticOSVisualLayer
    ): MysticOSVisualBoundaryRule;

    canOverlay(
        source: MysticOSVisualLayer,
        target: MysticOSVisualLayer
    ): boolean;

}
