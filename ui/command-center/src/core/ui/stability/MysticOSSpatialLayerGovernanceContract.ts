export type MysticOSLayerName =
    | "reality"
    | "spatial-world"
    | "founder"
    | "temple"
    | "overlay";


export interface MysticOSSpatialLayerGovernanceContract {

    getLayerOrder():
        Record<MysticOSLayerName, number>;


    canLayerCover(
        source: MysticOSLayerName,
        target: MysticOSLayerName
    ): boolean;


    isProtectedLayer(
        layer: MysticOSLayerName
    ): boolean;

}