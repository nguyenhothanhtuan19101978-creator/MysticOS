import {
    eventBus
} from "./EventBus";

import {
    memoryCore
} from "./MemoryCore";

import {
    identityCore
} from "./IdentityCore";

import {
    securityGuard
} from "./SecurityGuard";

import {
    securityContextManager
} from "../security/context/SecurityContextManager";


class MysticKernel {

    status = "OFFLINE";

    boot() {

        console.log(
            "🜂 MysticOS Kernel Booting..."
        );

        if (!securityContextManager.hasContext()) {
            securityGuard.bootstrap();
        }

        const context =
            securityContextManager.getContext();

        if (
            !securityGuard.authenticate(context)
        ) {
            console.log(
                "🔴 MysticOS Kernel security activation denied"
            );

            return;
        }

        this.status = "ONLINE";

        memoryCore.remember({

            id: "boot-001",

            type: "system",

            content:
                "MysticOS Kernel initialized",

            timestamp:
                Date.now()

        });

        eventBus.emit(
            "kernel.ready"
        );

        console.log(
            "🟢 MysticOS Kernel ONLINE"
        );
    }

    getStatus() {

        return {

            status: this.status,

            founder:
                identityCore.getIdentity()

        };

    }

}


export const mysticKernel =
    new MysticKernel();
