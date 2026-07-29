export type FounderPermissionLevel =
    | "CONSTITUTIONAL"
    | "STRATEGIC"
    | "EXECUTION";

export interface FounderPermission {
    level: FounderPermissionLevel;
    permissions: string[];
}
