export interface ProjectContinuityState {

    readonly projectName: string;

    readonly branch: string;

    readonly milestone: string;

    readonly timestamp: string;

    readonly completedModules: string[];

    readonly activeModules: string[];

    readonly nextAction: string;

    readonly buildStatus: "PASS" | "FAIL" | "UNKNOWN";

}