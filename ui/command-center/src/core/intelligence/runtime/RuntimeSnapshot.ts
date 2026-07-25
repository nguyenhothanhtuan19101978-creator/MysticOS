export interface RuntimeKernelSnapshot {

    online:boolean;

    uptime:number;

    services:string[];

}



export interface RuntimeAgentSnapshot {

    id:string;

    status?:string;

}



export interface RuntimeWorldSnapshot {

    id:string;

    name?:string;

}



export interface RuntimeTaskSnapshot {

    id:string;

    status?:string;

}



export interface RuntimeSnapshot {


    timestamp:number;


    kernel:
        RuntimeKernelSnapshot;



    worlds:
        RuntimeWorldSnapshot[];



    agents:
        RuntimeAgentSnapshot[];



    tasks:
        RuntimeTaskSnapshot[];



    memory:{

        count:number;

    };


}