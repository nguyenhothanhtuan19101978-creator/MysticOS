/**
 * MCK-SPACE-005.10
 *
 * Spatial Command Center Experience Assembly Contract
 */


export type SpatialExperienceAssemblyState =
    | "assembled"
    | "inactive";



export interface SpatialCommandCenterExperienceAssemblyContract {


    assemblyId:
        string;



    runtimeGatewayId:
        string;



    experienceId:
        string;



    activeEntityId:
        string;



    state:
        SpatialExperienceAssemblyState;



    ready:
        boolean;

}
