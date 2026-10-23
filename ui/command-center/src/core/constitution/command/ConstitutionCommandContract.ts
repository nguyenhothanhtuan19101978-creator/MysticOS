export type ConstitutionCommandType =

    | "STATUS"

    | "RULES"

    | "AUDIT"

    | "RISK";



export interface ConstitutionCommandRequest {


    command:

        ConstitutionCommandType;


    constitutionId:

        string;


    timestamp:

        number;

}



export interface ConstitutionCommandResponse {


    command:

        ConstitutionCommandType;


    success:

        boolean;


    data:

        unknown;


    timestamp:

        number;

}