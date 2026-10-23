export type MysticOSVisualBoundarySurface =
    | "founder"
    | "temple";

export type MysticOSIsolatedSurface =
    | "runtime"
    | "intelligence"
    | "governance"
    | "evolution"
    | "strategic-planning"
    | "reality-3d";

export interface MysticOSVisualBoundaryContract {

    readonly root: "spatial-root";

    readonly allowedSurfaces:
        readonly MysticOSVisualBoundarySurface[];

    readonly isolatedSurfaces:
        readonly MysticOSIsolatedSurface[];

    readonly runtimeVisualInjectionAllowed: false;

    readonly realityVisualInjectionAllowed: false;

}