export interface FounderShellContext {

    founderId: string;

    sessionId: string;

    activeWorkspace: string;

    securityLevel:
        | "NORMAL"
        | "SECURE"
        | "EMERGENCY";
}
