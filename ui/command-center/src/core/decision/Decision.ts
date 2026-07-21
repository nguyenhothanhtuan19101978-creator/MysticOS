export interface Decision {

    id: string;

    title: string;

    description?: string;

    confidence: number;

    priority: number;

    reward: number;

    risk: number;

    execute(): Promise<void> | void;

}