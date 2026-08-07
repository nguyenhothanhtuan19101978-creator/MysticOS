export type AgentMissionType =

    "SELF_ANALYSIS" |
    "SELF_IMPROVEMENT" |
    "AUTONOMOUS_DEVELOPMENT";



export interface AgentMissionContract {


    missionId: string;


    type:

        AgentMissionType;



    objective:

        string;



    constraints:

        string[];



    createdAt:

        number;
}