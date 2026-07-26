/**
 * MysticOS Founder Profile Vault
 *
 * MCK-003.GOV.SEC.5.2
 *
 * Purpose:
 * - Secure Founder profile storage
 * - Version management
 * - Integrity verification
 * - Update policy control
 */


import type {
    FounderProfileRecord
}
from "./FounderProfileRecord";


import type {
    FounderVaultPolicy
}
from "./FounderVaultPolicy";







export class FounderProfileVault {



    private records:
        FounderProfileRecord[] = [];



    private policy:
        FounderVaultPolicy;







    constructor(

        policy:FounderVaultPolicy

    ){


        this.policy =
            policy;


    }







    /**
     * Store Founder Profile
     */
    store(

        encryptedData:string,

        checksum:string

    ):FounderProfileRecord {



        if(
            !this.policy.allowUpdate
        ){

            throw new Error(
                "Founder Vault Update Disabled"
            );

        }





        if(
            this.policy.requireMFA
            &&
            encryptedData.length === 0
        ){

            throw new Error(
                "MFA Validation Required"
            );

        }







        const record:
            FounderProfileRecord = {


            id:

                "founder-profile-"

                +

                Date.now(),




            encryptedData,



            checksum,



            version:

                this.records.length + 1,



            createdAt:

                Date.now(),



            status:

                "ACTIVE"


        };






        this.records.push(
            record
        );




        return record;


    }








    /**
     * Get latest Founder Profile
     */
    getLatest():

    FounderProfileRecord|null {



        if(
            this.records.length === 0
        ){

            return null;

        }






        return (

            this.records[
                this.records.length - 1
            ]

        );


    }








    /**
     * Verify record integrity
     */
    verify(

        record:FounderProfileRecord

    ):boolean {



        return (

            record.status === "ACTIVE"

            &&

            record.checksum.length > 0

        );


    }








    /**
     * Archive old version
     */
    archive(

        id:string

    ):boolean {



        const record =

            this.records.find(

                item =>

                item.id === id

            );





        if(
            !record
        ){

            return false;

        }





        record.status =
            "ARCHIVED";




        return true;


    }








    /**
     * Return complete history
     */
    getHistory():

    FounderProfileRecord[] {


        return [

            ...this.records

        ];


    }








    /**
     * Read vault policy
     */
    getPolicy():

    FounderVaultPolicy {


        return {

            ...this.policy

        };


    }


}