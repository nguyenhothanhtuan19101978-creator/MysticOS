export interface RawOperationalRecord {

    sourceSheet:string;

    rowNumber:number;

    data:
        Record<string,unknown>;

}
