import { OperationalWorkbookParser }
from "../parser/OperationalWorkbookParser";


export function OperationalWorkbookIntelligenceTest(){


const parser =
new OperationalWorkbookParser();


const result =
parser.parse({

id:"workbook-001",

source:"excel",

sheets:[
"schedule"
],

importedAt:
"2026-08-15"

});


if(
result.status !== "PARSED"
){

throw new Error(
"Workbook parser failed"
);

}


return "Operational Workbook Intelligence PASS";


}
