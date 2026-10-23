export type AwakeningEventType =

  | "CHARACTER_AWAKENED"

  | "CHARACTER_STATUS_CHANGED"

  | "CHARACTER_SUSPENDED"

  | "CHARACTER_ARCHIVED";



export interface AwakeningEvent {


  type:
  AwakeningEventType;



  characterId:
  string;



  timestamp:
  number;



  metadata?:
  Record<string, unknown>;



}