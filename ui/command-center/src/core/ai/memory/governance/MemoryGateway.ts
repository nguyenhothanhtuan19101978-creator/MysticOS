import type {
    MemoryRecord
}
from "../MemoryRecord";


import {
    unifiedMemoryService
}
from "../UnifiedMemoryService";


import {
    MemoryAuthorityGuard
}
from "./MemoryAuthorityGuard";


import type {
    MemoryRole
}
from "./MemoryAccessPolicy";



export class MemoryGateway {


    remember(
        actor:string,
        role:MemoryRole,
        memory:MemoryRecord
    ){


        const allowed =
            MemoryAuthorityGuard.authorize(
                actor,
                role,
                "WRITE"
            );



        if(!allowed){

            throw new Error(
                "Memory access denied"
            );

        }



        return unifiedMemoryService.remember(
            memory
        );

    }


}



export const memoryGateway =
    new MemoryGateway();
