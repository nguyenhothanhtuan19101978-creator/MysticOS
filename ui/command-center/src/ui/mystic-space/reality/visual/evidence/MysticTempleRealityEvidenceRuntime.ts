import {

    MysticTempleRealityEvidenceStore

} from "./MysticTempleRealityEvidenceStore";


import type {

    MysticTempleRealityEvidenceRecord

} from "./MysticTempleRealityEvidenceContract";



export class MysticTempleRealityEvidenceRuntime {


    private store =
        new MysticTempleRealityEvidenceStore();



    record(

        evidence:
        MysticTempleRealityEvidenceRecord

    ){

        return this.store.append(
            evidence
        );

    }



    history(

        realityId:
        string

    ){

        return this.store.query(
            realityId
        );

    }

}