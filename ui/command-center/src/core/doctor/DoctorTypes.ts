export interface DoctorIssue {

    id: string;

    level: "info" | "warning" | "error";

    module: string;

    message: string;

}

export interface DoctorReport {

    passed: boolean;

    issues: DoctorIssue[];

}