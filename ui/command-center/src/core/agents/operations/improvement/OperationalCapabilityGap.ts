export interface OperationalCapabilityGap {

    gapId:string;

    capability:string;

    severity:
        | "CRITICAL"
        | "HIGH"
        | "MEDIUM"
        | "LOW";

    description:string;

}
