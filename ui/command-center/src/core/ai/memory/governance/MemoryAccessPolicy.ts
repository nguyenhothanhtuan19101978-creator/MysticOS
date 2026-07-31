export type MemoryRole =
    | "FOUNDER"
    | "COUNCIL"
    | "AGENT";


export type MemoryAction =
    | "READ"
    | "WRITE"
    | "UPDATE"
    | "DELETE";



export class MemoryAccessPolicy {


    static can(
        role: MemoryRole,
        action: MemoryAction
    ): boolean {


        if(role === "FOUNDER"){
            return true;
        }


        if(role === "COUNCIL"){

            return (
                action === "READ" ||
                action === "WRITE"
            );

        }


        if(role === "AGENT"){

            return (
                action === "READ"
            );

        }


        return false;

    }

}
