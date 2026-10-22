export interface Message {
  target: string;
  type: string;
  payload?: unknown;
}
