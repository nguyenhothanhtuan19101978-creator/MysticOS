export interface Decision {

    id:string;

    title:string;

    confidence:number;

    reason:string;

    execute:()=>Promise<void>|void;

}