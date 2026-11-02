
import {
    useCallback,
    useState
} from "react";

import {
    AutonomousWorldOrchestrator
} from "../orchestration/AutonomousWorldOrchestrator";

import {
    useAutonomousWorldLoop
} from "../orchestration/useAutonomousWorldLoop";

export interface LivingRealityRuntimeState {
    running: boolean;
    cycle: number;
    intelligence: number;
    temporal: number;
}

export function useLivingRealityRuntime() {
    const [orchestrator] = useState(
        () => new AutonomousWorldOrchestrator()
    );

    const [state, setState] =
        useState<LivingRealityRuntimeState>(
            () => ({ ...orchestrator.getState() })
        );

    const tick = useCallback(() => {
        orchestrator.tick();

        setState({
            ...orchestrator.getState()
        });
    }, [orchestrator]);

    useAutonomousWorldLoop(tick);

    return state;
}
