export type GovernanceAwarenessLevel =

    | "INFO"

    | "WARNING"

    | "CRITICAL";



export interface GovernanceAwarenessSignal {


    signalId:

        string;


    constitutionId:

        string;


    level:

        GovernanceAwarenessLevel;


    message:

        string;


    confidence:

        number;


    createdAt:

        number;

}