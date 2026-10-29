
import {
    useEffect,
    useState
} from "react";

import type {
    KernelStatus
} from "../core/status";

import {
    kernel
} from "../core/kernel";

export function useKernelStatus() {
    const [status, setStatus] = useState<KernelStatus>({
        online: kernel.isOnline(),
        health: "UNKNOWN",
        lifecycle: kernel.isOnline()
            ? "RUNNING"
            : "STOPPED",
        uptime: kernel.getUptime(),
        services: [],
        timestamp: Date.now()
    });

    useEffect(() => {
        const update = () => {
            const state = kernel.getState();

            setStatus({
                online: state.online,
                health: state.health ?? "UNKNOWN",
                lifecycle: state.lifecycle ?? (
                    state.online
                        ? "RUNNING"
                        : "STOPPED"
                ),
                uptime: state.uptime,
                services: state.services,
                timestamp: Date.now()
            });
        };

        const onStarted = () => update();
        const onReady = () => update();
        const onShutdown = () => update();

        kernel.eventBus.on(
            "kernel.started",
            onStarted
        );

        kernel.eventBus.on(
            "system.ready",
            onReady
        );

        kernel.eventBus.on(
            "kernel.shutdown",
            onShutdown
        );

        // Đồng bộ trạng thái ngay khi hook được khởi tạo.
        update();

        return () => {
            kernel.eventBus.off(
                "kernel.started",
                onStarted
            );

            kernel.eventBus.off(
                "system.ready",
                onReady
            );

            kernel.eventBus.off(
                "kernel.shutdown",
                onShutdown
            );
        };
    }, []);

    return status;
}
