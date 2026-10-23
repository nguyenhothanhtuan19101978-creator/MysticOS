export interface RealityPresenceContract {

    id:string;

    realmId:string;

    spatial:{
        x:number;
        y:number;
        z:number;
    };


    visual:{

        visible:boolean;

        intensity:number;

        aura:number;

    };


    state:
        | "manifested"
        | "transitioning"
        | "hidden";

}
