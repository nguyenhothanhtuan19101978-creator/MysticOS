import type {
    OperationalAssignmentRealityState
} from "./contracts/OperationalAssignmentRealityContract";

function cloneRealityState(state: OperationalAssignmentRealityState): OperationalAssignmentRealityState {
    return { ...state };
}

export class OperationalAssignmentRealityRegistry {
    private states: OperationalAssignmentRealityState[] = [];

    synchronize(state: OperationalAssignmentRealityState): void {
        const copy = cloneRealityState(state);
        const index = this.states.findIndex(item => item.assignmentId === copy.assignmentId);
        if (index >= 0) {
            this.states[index] = copy;
        } else {
            this.states.push(copy);
        }
    }

    getAll(): OperationalAssignmentRealityState[] {
        return this.states.map(cloneRealityState);
    }

    replaceAll(states: OperationalAssignmentRealityState[]): void {
        this.states = states.map(cloneRealityState);
    }

    getRealityState(assignmentId: string): OperationalAssignmentRealityState | undefined {
        const state = this.states.find(item => item.assignmentId === assignmentId);
        return state ? cloneRealityState(state) : undefined;
    }
}
