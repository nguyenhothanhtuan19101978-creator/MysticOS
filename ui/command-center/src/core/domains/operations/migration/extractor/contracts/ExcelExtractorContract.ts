export interface ExcelSheetMetadata {

    name:string;

    rows:number;

    columns:number;

    headers:string[];

}


export interface ExcelAnalysisReport {

    fileName:string;

    sheets:
        ExcelSheetMetadata[];

    createdAt:number;

}
