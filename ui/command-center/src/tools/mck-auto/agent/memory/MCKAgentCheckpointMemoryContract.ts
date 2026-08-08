export interface MCKAgentCheckpointRecord {


    checkpointId:

        string;


    sessionId:

        string;


    mckId:

        string;


    currentStep:

        string;


    runtimeState:

        string;


    createdAt:

        number;


}



export interface MCKAgentCheckpointQuery {


    sessionId:

        string;


    mckId:

        string;

}