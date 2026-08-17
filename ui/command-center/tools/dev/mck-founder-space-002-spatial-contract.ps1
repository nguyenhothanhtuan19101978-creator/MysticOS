$root = "src\core\spatial\founder"

New-Item -ItemType Directory -Force $root | Out-Null


@'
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
'@ | Set-Content "$root\FounderSpacePlacementContract.ts"



@'
import type {
    FounderSpacePlacementContract
}
from "./FounderSpacePlacementContract";


export class FounderSpaceRegistry {


    private placements:
    FounderSpacePlacementContract[] = [];


    register(
        placement:FounderSpacePlacementContract
    ){

        this.placements.push(
            placement
        );

    }


    find(
        id:string
    ){

        return this.placements.find(
            item =>
                item.id === id
        );

    }


    all(){

        return this.placements;

    }

}
'@ | Set-Content "$root\FounderSpaceRegistry.ts"



@'
import type {
    FounderSpacePlacementContract
}
from "./FounderSpacePlacementContract";


export const FounderSpacePlacementRuntime = {


    createDefault():

    FounderSpacePlacementContract {

        return {

            id:
                "founder-sanctum",

            zone:
                "founder",

            position:{

                x:0,

                y:0,

                z:10

            },

            scale:{

                x:1,

                y:1,

                z:1

            },

            visible:true

        };

    }


};
'@ | Set-Content "$root\FounderSpacePlacementRuntime.ts"



Write-Host ""
Write-Host "MCK-FOUNDER-SPACE-002 COMPLETE"
Write-Host "Founder Spatial Contract + Registry created"