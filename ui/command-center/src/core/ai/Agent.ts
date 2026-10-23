export type AgentStatus =
  | "idle"
  | "thinking"
  | "working"
  | "offline";



export interface Agent {

  id:string;

  name:string;

  role:string;

  department:string;

  intelligence:number;

  status:AgentStatus;

}