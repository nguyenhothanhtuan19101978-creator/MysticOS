export type RealmArrivalStatus =

    | "APPROACHING"
    | "ARRIVING"
    | "SYNCING"
    | "CONNECTED";


export interface RealmArrivalState {

    status:RealmArrivalStatus;

    currentRealm:string;

    recognitionLevel:number;

    environmentSync:number;

    arrivalEnergy:number;

}



export const CurrentRealmArrival:

RealmArrivalState =

{

status:
"CONNECTED",

currentRealm:
"Future Civilization Realm",

recognitionLevel:
97,

environmentSync:
96,

arrivalEnergy:
98

};
