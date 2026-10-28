export interface MysticOSRealmArrivalState {

    arrived:boolean;

    realmId?:string;

    message:string;

    timestamp:number;

}


export function createRealmArrivalState():

MysticOSRealmArrivalState {

    return {

        arrived:false,

        message:"",

        timestamp:Date.now()

    };

}



export function arriveRealm(

    realmId:string

):

MysticOSRealmArrivalState {


    return {

        arrived:true,

        realmId,

        message:
            `Entered realm ${realmId}`,

        timestamp:Date.now()

    };

}