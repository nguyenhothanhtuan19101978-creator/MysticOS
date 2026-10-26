/**
 * Mystic Intelligence Framework
 *
 * GetConstitutionObservationCommand
 *
 * MCK-028.3-B
 *
 * Read-only Constitution observation.
 */


import type {

    ConstitutionObservationBridge

} from "../../../constitution/ConstitutionObservationBridge";


import type {

    IntelligenceCommand

} from "../IntelligenceCommand";


import type {

    IntelligenceCommandResult

} from "../IntelligenceCommandResult";





export class GetConstitutionObservationCommand

implements IntelligenceCommand {



    public readonly id =

        "get-constitution-observation";



    public readonly description =

        "Get Constitution observation snapshot";





    private readonly bridge:

        ConstitutionObservationBridge;





    constructor(

        bridge:
            ConstitutionObservationBridge

    ){

        this.bridge =
            bridge;

    }






    async execute(

        _payload?: unknown

    ):
    Promise<IntelligenceCommandResult>{

        void _payload;



        return {


            success:true,


            data:

                this.bridge
                    .observe()


        };


    }



}
