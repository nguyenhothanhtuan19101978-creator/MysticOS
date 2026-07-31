import {
    kernel
} from "../../kernel";

import type {
    KernelStatusProvider
} from "./KernelStatusProvider";


export class DefaultKernelStatusProvider
implements KernelStatusProvider {


    isOnline(): boolean {

        return kernel.isOnline();

    }


}
