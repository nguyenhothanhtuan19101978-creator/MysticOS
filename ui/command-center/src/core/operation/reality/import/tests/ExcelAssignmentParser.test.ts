import {
 describe,
 it,
 expect
}
from "vitest";


import {
 ExcelAssignmentParser
}
from "../engine/ExcelAssignmentParser";



describe(
"MCK-OPERATION-003.2 Excel Assignment Import",
()=>{


it(
"parse assignment excel rows",
()=>{


const parser =
new ExcelAssignmentParser();



const result =
parser.parse([

{

MST:"MST-02",

Route:"Da Lat-Bao Loc",

Driver:"Driver-A",

Departure:"05:20",

Arrival:"11:30"

}

]);



expect(result.length)
.toBe(1);



expect(result[0].mst)
.toBe("MST-02");


});


});
