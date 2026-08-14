import type {
 XLSXWorkbook
}
from "../contracts/XLSXWorkbook";


export interface XLSXParserAdapter {


 parse(
    filePath:string
 ):
 Promise<XLSXWorkbook>;


}
