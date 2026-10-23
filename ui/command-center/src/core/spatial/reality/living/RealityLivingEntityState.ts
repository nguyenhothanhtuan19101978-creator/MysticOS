export interface RealityLivingEntityState {

    entityId:string;

    presence:
        | "present"
        | "inactive";

    activity:string;

}
