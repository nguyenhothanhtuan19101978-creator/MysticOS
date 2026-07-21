export interface Decision {

    id: string;

    title: string;

    description?: string;

    confidence: number;

    priority: number;

    risk: number;

    reward: number;

    execute(): Promise<void> | void;

}