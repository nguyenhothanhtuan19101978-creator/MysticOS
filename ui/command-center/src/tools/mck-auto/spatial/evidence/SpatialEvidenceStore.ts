import type {
    SpatialEvidenceRecord
} from "./SpatialEvidenceRecord";



export class SpatialEvidenceStore {


    private records:
        SpatialEvidenceRecord[] = [];



    add(
        record:
            SpatialEvidenceRecord
    ):
        void {


        this.records.push(
            record
        );

    }



    all():
        SpatialEvidenceRecord[] {


        return [
            ...this.records
        ];

    }



    latest():
        SpatialEvidenceRecord | undefined {


        return this.records[
            this.records.length - 1
        ];

    }

}