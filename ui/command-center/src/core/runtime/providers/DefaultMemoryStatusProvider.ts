import {
    memorySupervisorBridge
} from "../MemorySupervisorBridge";

import type {
    MemoryStatusProvider
} from "./MemoryStatusProvider";


export class DefaultMemoryStatusProvider
implements MemoryStatusProvider {


    status(): unknown {

        return memorySupervisorBridge.status();

    }


}
