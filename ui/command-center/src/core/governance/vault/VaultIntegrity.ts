/**
 * MysticOS Vault Integrity Monitor
 */


export class VaultIntegrity {


    verify(
        original:string,
        current:string
    ){


        return (
            original
            ===
            current
        );


    }



    detectTampering(
        payload:any
    ){

        if(
            !payload
        ){

            return true;

        }


        return false;

    }



}