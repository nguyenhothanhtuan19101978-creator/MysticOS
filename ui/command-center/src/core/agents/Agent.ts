export interface MysticAgent {

    id: string;

    name: string;

    description: string;

    start(): Promise<void> | void;

    think(): Promise<void> | void;

    stop(): Promise<void> | void;

}