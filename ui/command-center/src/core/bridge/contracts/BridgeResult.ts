export interface BridgeResult<T>{

    success:boolean;

    data?:T;

    error?:string;

    timestamp:number;

}
