export type TravelExperienceStatus =

    | "READY"
    | "DEPARTING"
    | "TRANSITIONING"
    | "ARRIVED";


export interface CrossRealityTravelState {

    status:TravelExperienceStatus;

    departureRealm:string;

    destinationRealm:string;

    transitionProgress:number;

    travelEnergy:number;

}



export const CurrentCrossRealityTravel:

CrossRealityTravelState =

{

status:
"TRANSITIONING",

departureRealm:
"Mystic Temple Reality",

destinationRealm:
"Future Civilization Realm",

transitionProgress:
88,

travelEnergy:
96

};
