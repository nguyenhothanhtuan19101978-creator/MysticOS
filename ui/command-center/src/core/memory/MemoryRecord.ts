export interface MemoryRecord<T = unknown> {
    key: string;
    value: T;
    timestamp: number;
    source: string;
}