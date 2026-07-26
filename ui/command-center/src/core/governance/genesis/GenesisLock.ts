/**
 * Immutable Genesis Lock
 */


export class GenesisLock {


    private locked:boolean=true;



    unlock(
        founderVerified:boolean
    ){


        if(
            !founderVerified
        ){

            return false;

        }


        this.locked=false;


        return true;


    }




    isLocked(){

        return this.locked;

    }


}