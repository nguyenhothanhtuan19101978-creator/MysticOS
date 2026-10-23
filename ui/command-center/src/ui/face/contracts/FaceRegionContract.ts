export type FaceRegionType =
    | "IDENTITY"
    | "NAVIGATION"
    | "WORLD"
    | "PRESENCE"
    | "STATUS";

export interface FaceRegionContract {
    regionId: string;
    type: FaceRegionType;
    visible: boolean;
    order: number;
}
