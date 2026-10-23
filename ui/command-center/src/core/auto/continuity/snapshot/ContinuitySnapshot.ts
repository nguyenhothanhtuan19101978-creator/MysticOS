export interface ContinuitySnapshot {

    readonly id: string;

    readonly createdAt: string;

    readonly projectState: unknown;

    readonly metadata: {
        source: "MACHINE";
        version: string;
    };

}