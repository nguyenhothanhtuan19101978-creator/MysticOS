export type MysticEvent =
  | "kernel.started"
  | "kernel.shutdown"
  | "world.ready"
  | "world.entered"
  | "navigation.changed"
  | "service.ready";


export interface WorldEnteredEvent {

  from: string;

  to: string;

}