// src/core/contracts/RuntimeContract.ts


export interface RuntimeContract {


    start():

    Promise<void>;



    stop():

    Promise<void>;



    isActive():

    boolean;



    status():

    unknown;



}