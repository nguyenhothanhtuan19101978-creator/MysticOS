import type { FounderEmergencyCommand } from "./FounderEmergencyCommand";

export interface EmergencyValidationResult {

    allowed: boolean;

    reason: string;
}

export class EmergencyAuthorityGuard {

    static verify(
        command: FounderEmergencyCommand
    ): EmergencyValidationResult {

        if (!command.issuedBy) {

            return {
                allowed: false,
                reason: "Emergency command issuer missing"
            };
        }

        return {
            allowed: true,
            reason: "Emergency authority verified"
        };
    }
}
