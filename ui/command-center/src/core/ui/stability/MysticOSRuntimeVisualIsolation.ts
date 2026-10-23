import type {
    MysticOSRuntimeVisualIsolationContract
} from "./MysticOSRuntimeVisualIsolationContract";


export const MYSTICOS_RUNTIME_VISUAL_ISOLATION:
    MysticOSRuntimeVisualIsolationContract = {

    mode: "CORE_ONLY",

    visualRootInjectionAllowed: false,

    allowedVisualBoundary: "none",

    runtimeMayObserve: true,

    runtimeMayProject: false

};
