/**
 * Governance Core Shield
 */


export class CoreShield {



    private locked:boolean =
        false;







    lock(){

        this.locked = true;

    }







    unlock(){

        this.locked = false;

    }







    isLocked(){

        return this.locked;

    }


}