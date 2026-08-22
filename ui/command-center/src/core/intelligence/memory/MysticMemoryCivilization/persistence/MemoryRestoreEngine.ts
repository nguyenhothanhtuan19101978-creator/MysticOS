import {
    MemoryVault
} from "./MemoryVault";


export class MemoryRestoreEngine {


    restore(
        vault: MemoryVault,
        snapshot: any
    ) {


        if(snapshot?.records){

            vault.restore(
                snapshot.records
            );

        }


        return true;

    }

}
