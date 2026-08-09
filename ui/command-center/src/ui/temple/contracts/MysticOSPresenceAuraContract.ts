export type MysticOSPresenceAuraMode =
    | "CALM"
    | "FOCUSED"
    | "ENGAGED";

export interface MysticOSPresenceAuraContract {
    id: string;
    mode: MysticOSPresenceAuraMode;
    intensity: number;
    color: string;
    enabled: boolean;
}