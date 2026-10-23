export interface MemoryAuditEntry {

    actor:string;

    action:string;

    allowed:boolean;

    timestamp:number;

    detail?:unknown;

}



class MemoryAuditLog {


    private entries:
        MemoryAuditEntry[] = [];



    record(
        entry:MemoryAuditEntry
    ):void {

        this.entries.push(entry);

    }



    list(){

        return [
            ...this.entries
        ];

    }


}


export const memoryAuditLog =
    new MemoryAuditLog();
