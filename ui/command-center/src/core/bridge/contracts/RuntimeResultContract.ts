export interface RuntimeResultContract {

    executionId:string;

    success:boolean;

    summary:string;

    output?:unknown;

    completedAt:number;

}
