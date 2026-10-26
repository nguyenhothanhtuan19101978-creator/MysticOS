import {
    MemoryVault
} from "./MemoryVault";


export class MemoryRestoreEngine {


    restore(
        vault: MemoryVault,
        snapshot: ReturnType<MemoryVault["snapshot"]>
    ) {


        if(snapshot?.records){

            vault.restore(
                snapshot.records
            );

        }


        return true;

    }

}
