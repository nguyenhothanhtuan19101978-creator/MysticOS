export interface OperationalAssignment {

    id: string;

    journey: string;

    objective: string;

    owner: string;

    domain: string;

    resource: string[];

    status:
        | "PLANNING"
        | "ASSIGNED"
        | "RUNNING"
        | "REVIEW"
        | "COMPLETED";

    evidenceRequired: boolean;

    source:
        | "EXCEL"
        | "FOUNDER_UI";

    createdAt: string;

    updatedAt: string;

}