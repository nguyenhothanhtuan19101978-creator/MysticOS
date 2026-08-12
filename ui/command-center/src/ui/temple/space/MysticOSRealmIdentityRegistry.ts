import type {

    MysticOSRealmIdentityRuntime

}
from "./MysticOSRealmIdentityRuntime";



const registry =

    new Map<
        string,
        MysticOSRealmIdentityRuntime
    >();



export function registerRealmIdentity(

    identity:MysticOSRealmIdentityRuntime

){

    registry.set(

        identity.realmId,

        identity

    );

}



export function resolveRealmIdentity(

    realmId:string

):

MysticOSRealmIdentityRuntime | undefined {


    return registry.get(

        realmId

    );

}



export function listRealmIdentities(){

    return [

        ...registry.values()

    ];

}