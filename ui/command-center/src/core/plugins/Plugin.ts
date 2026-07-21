export interface MysticPlugin {

    id: string;

    version: string;

    author?: string;

    start(): Promise<void> | void;

    stop(): Promise<void> | void;
}