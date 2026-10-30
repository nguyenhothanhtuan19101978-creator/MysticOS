import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from "vitest";

import { securityContextManager } from "../../../security/context/SecurityContextManager";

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

const { runtimeStart } = vi.hoisted(() => ({
    runtimeStart: vi.fn(),
}));

vi.mock("../CouncilAutonomousWorkRuntime", () => ({
    councilAutonomousWorkRuntime: {
        start: runtimeStart,
    },
}));

const { producerStart, producerConstruct } = vi.hoisted(() => ({
    producerStart: vi.fn(),
    producerConstruct: vi.fn(),
}));

vi.mock("../StrategicAwarenessDemandProducer", () => ({
    StrategicAwarenessDemandProducer: class {
        constructor() {
            producerConstruct();
        }

        start = producerStart;
    },
}));

const { objectiveActivationStart } = vi.hoisted(() => ({
    objectiveActivationStart: vi.fn(),
}));

vi.mock("../ProductionCouncilObjectiveActivation", () => ({
    productionCouncilObjectiveActivation: {
        start: objectiveActivationStart,
    },
}));

import {
    GenesisActivation,
} from "../../../BootSequence";

describe("GenesisActivation — Council Autonomous Work", () => {
    beforeEach(() => {
    vi.spyOn(
        securityContextManager,
        "getContext",
    ).mockReturnValue({
        contextId: "genesis-lifecycle-test-context",
        authentication: {
            status: "AUTHENTICATED",
        },
        session: {
            status: "ACTIVE",
        },
        status: "VALID",
        authorization: {
            capabilities: ["EVIDENCE_READ"],
        },
    } as never);
        runtimeStart.mockClear();
        producerStart.mockClear();
        objectiveActivationStart.mockClear();
    });

    it("starts the Council autonomous work runtime during Genesis", async () => {
        const result = await GenesisActivation();

        expect(result.success).toBe(true);

        expect(
            runtimeStart,
        ).toHaveBeenCalledTimes(1);
    });

    it("starts the Strategic Awareness Demand Producer during Genesis", async () => {
        await GenesisActivation();

        expect(
            producerStart,
        ).toHaveBeenCalledTimes(1);
    });

    it("starts the production Council objective activation during Genesis", async () => {
        await GenesisActivation();

        expect(
            objectiveActivationStart,
        ).toHaveBeenCalledTimes(1);
    });

    it("creates only one Strategic Awareness Demand Producer across repeated Genesis activation", async () => {
        await GenesisActivation();
        await GenesisActivation();

        expect(
            producerConstruct,
        ).toHaveBeenCalledTimes(1);
    });
});


