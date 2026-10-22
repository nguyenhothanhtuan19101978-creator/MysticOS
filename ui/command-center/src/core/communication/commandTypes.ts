export interface Command<T = unknown> {
  name: string;
  payload?: T;
}
