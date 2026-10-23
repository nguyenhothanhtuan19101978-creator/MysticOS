export interface FounderSpacePlacementContract {

    id:string;

    zone:string;

    position:{
        x:number;
        y:number;
        z:number;
    };

    scale:{
        x:number;
        y:number;
        z:number;
    };

    visible:boolean;

}
