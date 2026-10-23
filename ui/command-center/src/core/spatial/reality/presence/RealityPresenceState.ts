export interface RealityPresenceState {

    presenceId:string;

    active:boolean;

    timestamp:number;

    contract:{

        realmId:string;

        state:
        | "manifested"
        | "transitioning"
        | "hidden";

    };

}
