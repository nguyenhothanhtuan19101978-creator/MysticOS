import type { ContinuitySnapshot }
    from "../snapshot/ContinuitySnapshot";

import type { MachineTransferManifest }
    from "./MachineTransferManifest";


export interface MachineTransferPackage {

    readonly manifest:
        MachineTransferManifest;


    readonly snapshot:
        ContinuitySnapshot;

}