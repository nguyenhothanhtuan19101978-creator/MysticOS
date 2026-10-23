export interface SecretEncryptionBoundary {

    encrypt(
        plaintext: string
    ): string;

    decrypt(
        ciphertext: string
    ): string;

}