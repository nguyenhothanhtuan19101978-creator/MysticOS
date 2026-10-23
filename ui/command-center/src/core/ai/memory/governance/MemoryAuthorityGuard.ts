import {
    MemoryAccessPolicy
}
from "./MemoryAccessPolicy";


import type {
    MemoryRole,
    MemoryAction
}
from "./MemoryAccessPolicy";


import {
    memoryAuditLog
}
from "./MemoryAuditLog";


export class MemoryAuthorityGuard {


    static authorize(
        actor:string,
        role:MemoryRole,
        action:MemoryAction
    ):boolean {


        const allowed =
            MemoryAccessPolicy.can(
                role,
                action
            );


        memoryAuditLog.record({

            actor,

            action,

            allowed,

            timestamp:
                Date.now()

        });


        return allowed;

    }


}
