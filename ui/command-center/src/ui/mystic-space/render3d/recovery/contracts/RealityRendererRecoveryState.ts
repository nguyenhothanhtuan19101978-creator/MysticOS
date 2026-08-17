export type RealityRendererState =

    | "ACTIVE"
    | "LOST"
    | "RESTORED"
    | "FAILED";


export interface RealityRendererRecoveryState {

    state: RealityRendererState;

    timestamp:string;

}

