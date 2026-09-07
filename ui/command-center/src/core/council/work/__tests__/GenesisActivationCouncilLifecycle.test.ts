import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from "vitest";

vi.mock("../../../services", () => ({
    runtimeService: {
        initialize: vi.fn().mockResolvedValue(undefined),
    },
}));

vi.mock("../../../cognitive", () => ({
    cognitiveCoordinator: {
        activate: vi.fn(),
    },
}));

vi.mock("../../../intelligence", () => ({
    intelligenceLoop: {
        start: vi.fn(),
    },
}));

vi.mock("../../../../companion/Awareness", () => ({
    ActivateAwareness: vi.fn(),
}));

vi.mock("../../../runtime/SystemObserver", () => ({
    StartObserver: vi.fn(),
}));

vi.mock("../../../events/LegacyRuntimeEventAdapter", () => ({
    ActivateLegacyRuntimeEventAdapter: vi.fn(),
}));

vi.mock("../../../../runtime/RuntimeMonitor", () => ({
    RuntimeMonitor: class {
        start = vi.fn();
    },
}));

vi.mock("../../../events/RuntimeEventProbe", () => ({
    RuntimeEventProbe: vi.fn(),
}));

vi.mock("../../../founder/perception/bridge/startMysticEyeRuntimeBridge", () => ({
    StartMysticEyeRuntimeBridge: vi.fn(),
}));

vi.mock("../../../founder/perception/temporal/startTemporalPerception", () => ({
    StartTemporalPerception: vi.fn(),
}));

vi.mock("../../../founder/perception/context/startAwarenessPipelineRuntime", () => ({
    StartAwarenessPipelineRuntime: vi.fn(),
}));

vi.mock("../../../security/bridge/RuntimeSecurityEventListener", () => ({
    runtimeSecurityEventListener: {
        start: vi.fn(),
    },
}));

vi.mock("../../../security", () => ({
    securityRuntimeCoordinatorListener: {
        start: vi.fn(),
    },
}));

const { activateNext } = vi.hoisted(() => ({
    activateNext: vi.fn(),
}));

vi.mock("../CouncilAutonomousActivation", () => ({
    councilAutonomousActivation: {
        activateNext,
    },
}));

import {
    GenesisActivation,
} from "../../../BootSequence";

describe("GenesisActivation → Council Autonomous Work", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        activateNext.mockResolvedValue({
            activated: false,
            reason: "No autonomous Council work intent available",
            result: null,
        });
    });

    it("invokes Council autonomous activation during Genesis", async () => {
        const result = await GenesisActivation();

        expect(result.success).toBe(true);

        expect(
            activateNext,
        ).toHaveBeenCalledTimes(1);
    });
});