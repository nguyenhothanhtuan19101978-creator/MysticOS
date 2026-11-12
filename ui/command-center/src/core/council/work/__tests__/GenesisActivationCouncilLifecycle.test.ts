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

const { runtimeSetIntentSource, runtimeStart, runtimeStopAndDrain } = vi.hoisted(() => ({
    runtimeSetIntentSource: vi.fn(),
    runtimeStart: vi.fn(),
    runtimeStopAndDrain: vi.fn(),
}));

vi.mock("../CouncilAutonomousWorkRuntime", () => ({
    councilAutonomousWorkRuntime: {
        setIntentSource: runtimeSetIntentSource,
        start: runtimeStart,
        stopAndDrain: runtimeStopAndDrain,
    },
}));

const { producerStart, producerStopAndDrain, producerConstruct } = vi.hoisted(() => ({
    producerStart: vi.fn(),
    producerStopAndDrain: vi.fn(),
    producerConstruct: vi.fn(),
}));

vi.mock("../StrategicAwarenessDemandProducer", () => ({
    StrategicAwarenessDemandProducer: class {
        constructor() {
            producerConstruct();
        }

        start = producerStart;
        stopAndDrain = producerStopAndDrain;
    },
}));

const { objectiveActivationStart, objectiveActivationReset } = vi.hoisted(() => ({
    objectiveActivationStart: vi.fn(),
    objectiveActivationReset: vi.fn(),
}));

vi.mock("../ProductionCouncilObjectiveActivation", () => ({
    productionCouncilObjectiveActivation: {
        start: objectiveActivationStart,
        reset: objectiveActivationReset,
    },
}));

import {
    GenesisActivation,
    GenesisDeactivation,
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
        runtimeSetIntentSource.mockClear();
        runtimeStart.mockClear();
        runtimeStopAndDrain.mockReset();
        runtimeStopAndDrain.mockResolvedValue(undefined);
        producerStart.mockClear();
        producerStopAndDrain.mockReset();
        producerStopAndDrain.mockResolvedValue(undefined);
        objectiveActivationStart.mockClear();
        objectiveActivationReset.mockClear();
    });

    it("starts the Council autonomous work runtime during Genesis", async () => {
        const result = await GenesisActivation();

        expect(result.success).toBe(true);

        expect(runtimeSetIntentSource).toHaveBeenCalledTimes(1);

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

    it("drains the Council runtime after stopping the demand producer", async () => {
        await GenesisDeactivation();

        expect(producerStopAndDrain).toHaveBeenCalledTimes(1);
        expect(objectiveActivationReset).toHaveBeenCalledTimes(1);
        expect(runtimeStopAndDrain).toHaveBeenCalledTimes(1);

        expect(producerStopAndDrain.mock.invocationCallOrder[0]).toBeLessThan(
            runtimeStopAndDrain.mock.invocationCallOrder[0],
        );
    });

    it("cleans up after activation failure and preserves the original error", async () => {
        const activationError = new Error("objective activation failed");
        const cleanupError = new Error("runtime drain failed");

        objectiveActivationStart.mockImplementationOnce(() => {
            throw activationError;
        });

        runtimeStopAndDrain.mockRejectedValueOnce(cleanupError);

        const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

        try {
            await expect(GenesisActivation()).rejects.toBe(activationError);
        } finally {
            consoleErrorSpy.mockRestore();
        }

        expect(producerStopAndDrain).toHaveBeenCalledTimes(1);
        expect(objectiveActivationReset).toHaveBeenCalledTimes(1);
        expect(runtimeStopAndDrain).toHaveBeenCalledTimes(1);

        expect(producerStopAndDrain.mock.invocationCallOrder[0]).toBeLessThan(
            runtimeStopAndDrain.mock.invocationCallOrder[0],
        );
    });});


