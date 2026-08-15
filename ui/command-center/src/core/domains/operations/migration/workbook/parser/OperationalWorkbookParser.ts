import type { OperationalWorkbookContract }
from "../contracts/OperationalWorkbookContract";


export class OperationalWorkbookParser {


    parse(
        workbook:OperationalWorkbookContract
    ){

        return {

            workbookId:
            workbook.id,

            sheets:
            workbook.sheets,

            status:
            "PARSED"

        };

    }


}
