import type {
    TempleSpaceContract
}
from "./TempleSpaceContract";


export interface TempleSpaceRegistryContract {


    spaces: TempleSpaceContract[];


    register(
        space: TempleSpaceContract
    ): void;


    find(
        id:string
    ):
    TempleSpaceContract | undefined;


}