export type ProtectionModeState =

    | "NORMAL"

    | "ARMING"

    | "PROTECTED"

    | "RECOVERY";



export interface ProtectionModeContract {


    id:

        string;



    state:

        ProtectionModeState;



    level:

        number;



    systemGuardEnabled:

        boolean;



    runtimeIsolationEnabled:

        boolean;



    enabled:

        boolean;

}