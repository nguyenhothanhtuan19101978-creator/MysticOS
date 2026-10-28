export interface MysticOSRealmMemoryImprint {

    id:string;

    realmId:string;

    visited:boolean;

    visitCount:number;

    firstArrival:number;

    lastArrival:number;

    memoryNote:string;

}



export function createRealmMemoryImprint(

    realmId:string

):

MysticOSRealmMemoryImprint {


    const now = Date.now();


    return {

        id:
            `realm-memory-${realmId}`,

        realmId,

        visited:true,

        visitCount:1,

        firstArrival:now,

        lastArrival:now,

        memoryNote:
            `First arrival recorded for ${realmId}`

    };

}



export function updateRealmMemoryImprint(

    memory:MysticOSRealmMemoryImprint

):

MysticOSRealmMemoryImprint {


    return {

        ...memory,

        visited:true,

        visitCount:
            memory.visitCount + 1,

        lastArrival:
            Date.now(),

        memoryNote:
            `Realm revisited ${memory.visitCount + 1} times`

    };

}