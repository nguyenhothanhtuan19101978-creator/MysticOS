/**
 * MysticOS Identity Verification
 *
 * MCK-003.GOV.SEC.7.0
 */


export interface Identity {


    id:string;


    type:string;


    signature:string;


}







export class IdentityVerifier {



    verify(

        identity:Identity

    ):boolean {


        return (

            identity.id.length > 0

            &&

            identity.signature.length > 0

        );


    }


}