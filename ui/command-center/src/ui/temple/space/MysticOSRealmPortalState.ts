import type {
    MysticOSRealmPortalContract
}
from "./MysticOSRealmPortalContract";


export interface MysticOSRealmPortalState {

    portal:
        MysticOSRealmPortalContract;


    opened:
        boolean;


    entered:
        boolean;

}



export function createRealmPortalState(
    portal: MysticOSRealmPortalContract
): MysticOSRealmPortalState {

    return {

        portal,

        opened:false,

        entered:false

    };

}