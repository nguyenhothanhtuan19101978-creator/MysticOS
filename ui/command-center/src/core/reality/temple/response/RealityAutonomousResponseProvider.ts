import type {
    RealityAutonomousResponseState
} from "./RealityAutonomousResponseState";

export class RealityAutonomousResponseProvider {

    private readonly state:
        RealityAutonomousResponseState;

    constructor(
        state: RealityAutonomousResponseState
    ) {
        this.state = state;
    }

    provide():
        RealityAutonomousResponseState {

        return this.state;
    }
}
