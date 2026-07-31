export interface RuntimeModule {
  id: string;
  name: string;

  initialize(): Promise<void> | void;

  shutdown(): Promise<void> | void;
}
