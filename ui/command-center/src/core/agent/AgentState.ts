// src/core/agent/AgentState.ts


export const AgentState = {


    IDLE: "idle",


    THINKING: "thinking",


    ACTING: "acting",


    LEARNING: "learning",


    ERROR: "error"


} as const;





export type AgentState =

    typeof AgentState[keyof typeof AgentState];