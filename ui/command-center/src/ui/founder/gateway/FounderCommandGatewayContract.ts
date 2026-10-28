export type FounderCommandGatewayState =

    | "READY"

    | "PROCESSING"

    | "COMPLETED"

    | "REJECTED";



export interface FounderCommandGatewayContract {


    id:

        string;



    state:

        FounderCommandGatewayState;



    commandId:

        string;



    constitutionValidated:

        boolean;



    enabled:

        boolean;

}