export interface HealthStatus {

    healthy: boolean;

    score: number;

    message: string;

}

export class HealthValidator {

    validate(): HealthStatus {

        return {

            healthy: true,

            score: 100,

            message: "Governance healthy"

        };

    }

}