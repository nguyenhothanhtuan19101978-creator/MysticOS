import type {
    MysticOSRealmPortalContract
}
from "./MysticOSRealmPortalContract";


export interface MysticOSRealmTransitionState {

    active:boolean;

    fromRealm?:string;

    toRealm?:string;

    progress:number;

    timestamp:number;

}



export function createRealmTransitionState():

MysticOSRealmTransitionState {

    return {

        active:false,

        progress:0,

        timestamp:Date.now()

    };

}



export function startRealmTransition(

    portal:MysticOSRealmPortalContract

):

MysticOSRealmTransitionState {


    return {

        active:true,

        fromRealm:portal.id,

        toRealm:portal.id,

        progress:0,

        timestamp:Date.now()

    };

}



export function completeRealmTransition(

    state:MysticOSRealmTransitionState

):

MysticOSRealmTransitionState {


    return {

        ...state,

        active:false,

        progress:1,

        timestamp:Date.now()

    };

}