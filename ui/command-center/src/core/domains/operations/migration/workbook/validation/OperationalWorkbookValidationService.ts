export class OperationalWorkbookValidationService {


    validate(
        data:any
    ){

        return {

            valid:
            data !== undefined

        };

    }


}
