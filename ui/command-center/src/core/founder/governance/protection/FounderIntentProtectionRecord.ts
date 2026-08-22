/**
 * MCK-FOUNDER-DOMAIN-002.4
 *
 * Founder Intent Protection Record
 *
 * Protects original Founder intention
 * before runtime interpretation.
 */


export interface FounderIntentProtectionRecord {


    source:

        "FOUNDER";


    originalIntent:

        string;


    protectedIntent:

        string;


    integrity:

        "VALID"
        | "ALTERED";


    authority:

        "FOUNDER";


    timestamp:

        number;

}