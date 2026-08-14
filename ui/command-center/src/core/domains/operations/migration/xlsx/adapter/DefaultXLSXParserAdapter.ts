import type {
 XLSXParserAdapter
}
from "../contracts/XLSXParserAdapter";


import type {
 XLSXWorkbook
}
from "../contracts/XLSXWorkbook";


export class DefaultXLSXParserAdapter
implements XLSXParserAdapter {


async parse(
 filePath:string
):
Promise<XLSXWorkbook>{


return {

 fileName:filePath,

 sheets:[]

};


}


}
