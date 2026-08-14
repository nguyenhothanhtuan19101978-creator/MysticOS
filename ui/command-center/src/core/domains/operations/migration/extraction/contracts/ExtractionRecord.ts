export interface ExtractionRecord {

 sourceSheet:string;

 rowNumber:number;

 data:
 Record<string,unknown>;

}


export interface ExtractionResult {

 entity:string;

 records:
 ExtractionRecord[];

}
