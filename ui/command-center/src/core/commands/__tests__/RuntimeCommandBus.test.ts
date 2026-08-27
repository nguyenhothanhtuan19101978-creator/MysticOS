import { describe, expect, it, vi } from "vitest";

import { runtimeCommandBus } from "../RuntimeCommandBus";
import { runtimeCommandRegistry } from "../RuntimeCommandRegistry";

describe("RuntimeCommandBus", () => {

    it("dispatches by command type to RuntimeCommandRegistry", () => {

        const handler = vi.fn();

        const commandType =
            "TEST_RUNTIME_COMMAND";

        runtimeCommandRegistry.register(
            commandType,
            handler
        );

        runtimeCommandBus.dispatch({

            id:
                "test-command-instance",

            type:
                commandType,

            source:
                "TEST",

            timestamp:
                Date.now(),

            payload:
                {
                    value: 42
                }

        });

        expect(handler).toHaveBeenCalledWith({
            value: 42
        });

    });

});
