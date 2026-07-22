import type { VisionState } from "./VisionState";

class VisionManager {

    private states: VisionState[] = [];

    //------------------------------------
    // Add Vision State
    //------------------------------------

    report(state: VisionState) {

        this.states.push(state);

    }

    //------------------------------------
    // Read All States
    //------------------------------------

    getStates(): VisionState[] {

        return [...this.states];

    }

    //------------------------------------
    // Latest State
    //------------------------------------

    latest(): VisionState | undefined {

        return this.states.at(-1);

    }

    //------------------------------------
    // Clear
    //------------------------------------

    clear() {

        this.states = [];

    }

}

export const visionManager =
    new VisionManager();