import type { ContinuitySnapshot }
    from "../snapshot/ContinuitySnapshot";

import type { MachineTransferPackage }
    from "./MachineTransferPackage";


export class MachineTransferPackageBuilder {


    build(
        snapshot: ContinuitySnapshot
    ): MachineTransferPackage {


        return {

            manifest: {

                packageId:
                    crypto.randomUUID(),

                createdAt:
                    new Date().toISOString(),

                sourceMachine:
                    "UNKNOWN",

                project:
                    "MysticOS",

                version:
                    "0.1"

            },


            snapshot

        };

    }

}