export interface AgentMissionResultContract {


    missionId:

        string;



    status:

        "CREATED" |
        "RUNNING" |
        "COMPLETED" |
        "FAILED";



    findings:

        string[];



    confidence:

        number;



    timestamp:

        number;
}