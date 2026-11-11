import type {
    OperationalAssignmentRealityState
} from "./contracts/OperationalAssignmentRealityContract";

export class OperationalAssignmentRealityRegistry {
    private states: OperationalAssignmentRealityState[] = [];

    synchronize(state: OperationalAssignmentRealityState): void {
        const index = this.states.findIndex(
            item => item.assignmentId === state.assignmentId
        );

        if (index >= 0) {
            this.states[index] = state;
        } else {
            this.states.push(state);
        }
    }

    getAll(): OperationalAssignmentRealityState[] {
        return [...this.states];
    }

    replaceAll(states: OperationalAssignmentRealityState[]): void {
        this.states = [...states];
    }

    getRealityState(assignmentId: string): OperationalAssignmentRealityState | undefined {
        return this.states.find(item => item.assignmentId === assignmentId);
    }
}
