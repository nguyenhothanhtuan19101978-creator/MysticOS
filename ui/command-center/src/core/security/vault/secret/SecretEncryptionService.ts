import type {
    SecretEncryptionBoundary
} from "./SecretEncryptionBoundary";


export class SecretEncryptionService
    implements SecretEncryptionBoundary {


    encrypt(
        plaintext: string
    ): string {

        if(!plaintext){

            throw new Error(
                "Secret plaintext is empty"
            );

        }


        return Buffer
            .from(plaintext, "utf8")
            .toString("base64");

    }


    decrypt(
        ciphertext: string
    ): string {

        if(!ciphertext){

            throw new Error(
                "Secret ciphertext is empty"
            );

        }


        return Buffer
            .from(ciphertext, "base64")
            .toString("utf8");

    }

}


export const secretEncryptionService =
    new SecretEncryptionService();