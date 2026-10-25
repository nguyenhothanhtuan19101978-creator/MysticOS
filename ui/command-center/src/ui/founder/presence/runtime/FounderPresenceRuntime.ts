export interface FounderPresenceState {

    active:boolean;

    identity:string;

    presence:string;

}


export class FounderPresenceRuntime {


    private state:FounderPresenceState = {

        active:true,

        identity:"NGUYỄN HỒ THANH TUẤN",

        presence:"founder-genesis"

    };


    getState(){

        return this.state;

    }


}