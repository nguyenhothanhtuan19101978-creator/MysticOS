export type RealityPresenceState =

    | "dormant"
    | "active"
    | "awakened"
    | "transcendent";



export interface RealityAvatarPresenceState {


id:string;


presence:RealityPresenceState;


energy:number;


aura:number;


}

