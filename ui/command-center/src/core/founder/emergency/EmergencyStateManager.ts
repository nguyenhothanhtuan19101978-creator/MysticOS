export type SystemEmergencyState =
    | "NORMAL"
    | "WARNING"
    | "EMERGENCY"
    | "RECOVERY";

export class EmergencyStateManager {

    private state: SystemEmergencyState =
        "NORMAL";

    getState(): SystemEmergencyState {
        return this.state;
    }

    setState(
        state: SystemEmergencyState
    ): void {
        this.state = state;
    }
}
