export type MysticOSRuntimeVisualIsolationMode =
    | "CORE_ONLY";

export interface MysticOSRuntimeVisualIsolationContract {

    readonly mode:
        MysticOSRuntimeVisualIsolationMode;

    readonly visualRootInjectionAllowed:
        false;

    readonly allowedVisualBoundary:
        "none";

    readonly runtimeMayObserve:
        true;

    readonly runtimeMayProject:
        false;

}
