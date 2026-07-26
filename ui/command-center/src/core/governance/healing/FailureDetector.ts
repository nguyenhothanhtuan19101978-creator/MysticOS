export interface FailureEvent {

    id: string;

    component: string;

    severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

    description: string;

    timestamp: number;

}

export class FailureDetector {

    detect(event: FailureEvent): boolean {

        return event.severity !== "LOW";

    }

}