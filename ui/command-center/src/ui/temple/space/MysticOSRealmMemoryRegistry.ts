import type {
    MysticOSRealmMemoryImprint
}
from "./MysticOSRealmMemoryImprint";


const realmMemory =
    new Map<string,MysticOSRealmMemoryImprint>();



export function registerRealmMemory(

    memory:MysticOSRealmMemoryImprint

){

    realmMemory.set(

        memory.realmId,

        memory

    );

}



export function getRealmMemory(

    realmId:string

):

MysticOSRealmMemoryImprint | undefined {


    return realmMemory.get(

        realmId

    );

}



export function getAllRealmMemory(){

    return [

        ...realmMemory.values()

    ];

}