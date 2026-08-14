export type OperationalEntityType =
 | "DRIVER"
 | "VEHICLE"
 | "ROUTE"
 | "DISPATCH"
 | "ATTENDANCE";


export interface ExcelSheetMapping {

 sheetName:string;

 entity:
 OperationalEntityType;

 description:string;

}
