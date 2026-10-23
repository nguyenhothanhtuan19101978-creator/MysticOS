export type MysticOSSurfaceId =
    | "FOUNDER"
    | "RUNTIME"
    | "INTELLIGENCE"
    | "GOVERNANCE"
    | "EVOLUTION"
    | "STRATEGIC_PLANNING";


export interface MysticOSSurfaceActivationContract {

    activate(
        surface:MysticOSSurfaceId
    ):void;


    deactivate(
        surface:MysticOSSurfaceId
    ):void;


    isActive(
        surface:MysticOSSurfaceId
    ):boolean;

}
