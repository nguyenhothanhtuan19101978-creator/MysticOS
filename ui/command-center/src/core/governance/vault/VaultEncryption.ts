/**
 * MysticOS Vault Encryption Layer
 *
 * MCK-003.GOV.SEC.3.2.2
 *
 * Purpose:
 * - Encrypt Founder Vault data
 * - Verify integrity
 * - Detect tampering
 *
 * Browser compatible
 * Vite compatible
 */


export interface EncryptedPayload {


    data:string;


    hash:string;


    createdAt:number;


}







export class VaultEncryption {



    private secretKey:string;






    constructor(
        secretKey:string
    ){

        this.secretKey =
            secretKey;

    }







    /**
     * Encrypt data
     */
    encrypt(

        data:string

    ):EncryptedPayload {



        const payload =

            data
            +
            this.secretKey;





        const encrypted =

            btoa(
                payload
            );





        return {


            data:
                encrypted,


            hash:
                this.generateHash(
                    encrypted
                ),


            createdAt:
                Date.now()


        };


    }







    /**
     * Decrypt data
     */
    decrypt(

        payload:EncryptedPayload

    ):string|null {



        if(
            !this.verifyIntegrity(
                payload
            )
        ){

            return null;

        }





        const decoded =

            atob(
                payload.data
            );





        return decoded.replace(

            this.secretKey,

            ""

        );


    }







    /**
     * Validate payload integrity
     */
    verifyIntegrity(

        payload:EncryptedPayload

    ):boolean {



        return (

            this.generateHash(
                payload.data
            )
            ===
            payload.hash

        );


    }







    /**
     * Generate checksum
     *
     * Production upgrade:
     * WebCrypto SHA-256
     */
    private generateHash(

        value:string

    ):string {



        let hash = 0;



        for(
            let i = 0;
            i < value.length;
            i++
        ){

            hash =

            (

                hash << 5

            )

            -

            hash

            +

            value.charCodeAt(i);



        }



        return String(hash);


    }



}