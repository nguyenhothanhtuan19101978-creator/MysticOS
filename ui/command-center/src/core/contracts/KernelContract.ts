// src/core/contracts/KernelContract.ts


export interface KernelContract {


    /**
     * Check Kernel availability
     */
    isOnline():

    boolean;



    /**
     * Kernel identity
     */
    getIdentity?():

    unknown;



    /**
     * Kernel lifecycle state
     */
    getState?():

    unknown;


}