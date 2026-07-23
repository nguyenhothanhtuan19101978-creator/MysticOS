export interface EventListener<T = unknown> {

  event: string;

  handler(
    payload: T
  ): void;

}