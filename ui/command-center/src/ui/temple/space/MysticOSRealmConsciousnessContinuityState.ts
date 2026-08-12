import type {
    MysticOSRealmConsciousnessContinuity
}
from "./MysticOSRealmConsciousnessContinuity";


export interface MysticOSRealmConsciousnessContinuityState {

    activeRealm?:
        MysticOSRealmConsciousnessContinuity;


    history:
        MysticOSRealmConsciousnessContinuity[];

}



export function createRealmConsciousnessContinuityState():

MysticOSRealmConsciousnessContinuityState {

    return {

        history: []

    };

}