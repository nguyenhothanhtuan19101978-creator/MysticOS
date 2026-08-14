import {
 OperationalSheetMappings
}
from "../maps/OperationalSheetMappings";


export class SheetMappingResolver {


resolve(
 sheetName:string
){

return OperationalSheetMappings
.find(
 x=>x.sheetName===sheetName
);


}


}
