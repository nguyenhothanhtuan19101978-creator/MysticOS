export interface MysticOSRealmIdentityRuntime {

    id:string;

    realmId:string;

    name:string;

    discovered:boolean;

    visits:number;

    firstSeen:number;

    lastSeen:number;

    affinity:number;

}



export function createRealmIdentity(

    realmId:string,

    name:string

):

MysticOSRealmIdentityRuntime {


    const now = Date.now();


    return {

        id:
            `realm-identity-${realmId}`,

        realmId,

        name,

        discovered:true,

        visits:1,

        firstSeen:now,

        lastSeen:now,

        affinity:0

    };

}



export function updateRealmIdentity(

    identity:MysticOSRealmIdentityRuntime

):

MysticOSRealmIdentityRuntime {


    return {

        ...identity,

        visits:
            identity.visits + 1,

        lastSeen:
            Date.now(),

        affinity:
            Math.min(

                identity.affinity + 1,

                100

            )

    };

}