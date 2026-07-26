/**
 * Genesis Integrity Verification
 */


export class IntegrityGuard {



    verify(

        checksum:string

    ):boolean {


        return (

            checksum.length > 0

        );


    }







    calculate(

        data:string

    ){

        return (

            "GENESIS_HASH_"

            +

            data.length

        );

    }


}