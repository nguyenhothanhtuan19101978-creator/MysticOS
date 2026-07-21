export interface MysticEvent<T = unknown> {
  type: string;
  payload?: T;
  timestamp: number;
}