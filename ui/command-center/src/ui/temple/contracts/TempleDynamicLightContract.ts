export type TempleDynamicLightMode =
    | "AMBIENT"
    | "FOCUSED"
    | "AWAKENED";

export interface TempleDynamicLightContract {
    id: string;
    mode: TempleDynamicLightMode;
    intensity: number;
    color: string;
    enabled: boolean;
}