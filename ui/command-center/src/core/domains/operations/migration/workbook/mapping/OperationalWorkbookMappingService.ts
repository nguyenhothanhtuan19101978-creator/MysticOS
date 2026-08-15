export class OperationalWorkbookMappingService {


    map(
        record:any
    ){

        return {

            type:
            "OPERATIONAL_RECORD",

            source:
            record

        };

    }


}
