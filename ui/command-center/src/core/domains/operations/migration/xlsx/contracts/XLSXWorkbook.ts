export interface XLSXWorkbook {

    fileName:string;

    sheets:
        XLSXSheet[];

}


export interface XLSXSheet {

    name:string;

    rows:
        Record<string,unknown>[];

}
