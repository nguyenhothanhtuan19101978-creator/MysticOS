export type MysticOSLivingSpaceStatus =

    | "DORMANT"

    | "ACTIVE"

    | "FOCUSED"

    | "ENGAGED";



export interface MysticOSLivingSpaceSurfaceContract {


    id:

        string;



    name:

        string;



    status:

        MysticOSLivingSpaceStatus;



    visible:

        boolean;



}