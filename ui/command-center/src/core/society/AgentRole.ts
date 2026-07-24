// src/core/society/AgentRole.ts


export const AgentRole = {


    WORKER: "worker",


    ANALYST: "analyst",


    PLANNER: "planner",


    GUARDIAN: "guardian",


    LEADER: "leader"


} as const;





export type AgentRole =

    typeof AgentRole[keyof typeof AgentRole];