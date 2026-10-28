import type {

    MysticTempleRealityEvidenceRecord

} from "./MysticTempleRealityEvidenceContract";



export class MysticTempleRealityEvidenceStore {


    private records:
    MysticTempleRealityEvidenceRecord[] = [];



    append(

        record:
        MysticTempleRealityEvidenceRecord

    ){

        this.records.push(record);


        return record;

    }



    query(

        realityId:
        string

    ){

        return this.records.filter(

            record =>
            record.realityId === realityId

        );

    }



    all(){

        return [
            ...this.records
        ];

    }

}