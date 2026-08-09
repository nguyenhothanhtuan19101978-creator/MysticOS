/**
 * MysticOS Genesis Vault
 *
 * MCK-003.GOV.SEC.3.2.4
 */


import type {
    GenesisState
}
from "./GenesisState";;


import {
 GenesisLock
}
from "./GenesisLock";





export class GenesisVault {



    private readonly genesis:
        GenesisState;



    private lock:
        GenesisLock;




    constructor(
        state:GenesisState
    ){


        this.genesis =
            state;


        this.lock =
            new GenesisLock();


    }






    /**
     * Runtime chỉ được đọc
     */
    read():

    GenesisState{


        return {

            ...this.genesis

        };


    }







    /**
     * Founder mở khóa Recovery
     */
    authorizeRecovery(
        founderVerified:boolean
    ){


        return this.lock.unlock(
            founderVerified
        );


    }






    getStatus(){


        return {


            locked:
                this.lock.isLocked(),


            version:
                this.genesis.version


        };


    }



}
