/**
 * MysticOS Bootstrap Integration Registry
 *
 * MXA-AUTO-002.A.3.2
 *
 * Tracks bootstrap capabilities.
 */


export interface BootstrapCapability {

    name:string;

    status:
        "AVAILABLE"
        |
        "MISSING";

}


export class BootstrapIntegrationRegistry {


    private capabilities:
        BootstrapCapability[] = [

        {
            name:
                "SessionContextReader",

            status:
                "AVAILABLE"
        },

        {
            name:
                "ArchitectureStatusReader",

            status:
                "AVAILABLE"
        }

    ];



    list(){

        return this.capabilities;

    }



    verify(){

        return this.capabilities.every(
            item =>
                item.status === "AVAILABLE"
        );

    }


}
