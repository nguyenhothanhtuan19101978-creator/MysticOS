
import {
    useEffect,
    useRef,
    useState
} from "react";

import type {
    StrategicAwarenessCommandResult
} from "../../../core/world/constitution/StrategicAwarenessCommandBridgeContract";

import {
    strategicAwarenessCommandSurfaceBinding
} from "../binding/StrategicAwarenessCommandSurfaceBinding";

export function StrategicAwarenessCommandSurface() {
    const executedRef = useRef(false);

    const [result, setResult] =
        useState<StrategicAwarenessCommandResult | null>(null);

    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (executedRef.current) {
            return;
        }

        executedRef.current = true;

        void Promise.resolve().then(() => {
            try {
                const commandResult =
                    strategicAwarenessCommandSurfaceBinding.execute();

                setResult(commandResult);
            } catch (caught: unknown) {
                setError(
                    caught instanceof Error
                        ? caught.message
                        : String(caught)
                );
            }
        });
    }, []);

    return (
        <section
            data-mystic-surface="strategic-awareness-command"
            style={{
                display: "grid",
                gap: "12px",
                padding: "20px",
                border: "1px solid rgba(120,160,255,.25)",
                borderRadius: "16px"
            }}
        >
            <h2>
                Strategic Awareness Command
            </h2>

            <div>
                Status: {result?.status ?? (error ? "FAILED" : "PENDING")}
            </div>

            <div>
                {result?.message ?? error ?? "Observing strategic state..."}
            </div>
        </section>
    );
}
