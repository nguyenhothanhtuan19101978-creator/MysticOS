export interface Command {
  id: string;
  name: string;
  execute(): Promise<void> | void;
}
