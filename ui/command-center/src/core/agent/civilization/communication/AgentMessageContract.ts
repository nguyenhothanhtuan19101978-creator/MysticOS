export type AgentMessageType =

    "REQUEST" |
    "RESPONSE" |
    "NOTIFICATION";



export type AgentMessagePriority =

    "LOW" |
    "NORMAL" |
    "HIGH" |
    "CRITICAL";



export interface AgentMessageContract {


    messageId:

        string;



    senderId:

        string;



    receiverId:

        string;



    type:

        AgentMessageType;



    priority:

        AgentMessagePriority;



    intent:

        string;



    payload:

        unknown;



    trace:

        string[];



    createdAt:

        number;

}