import type {
    CouncilVerificationSnapshot
} from "./CouncilVerificationSnapshot";



export class CouncilVerificationStore {


    private snapshots:
        CouncilVerificationSnapshot[] = [];



    add(
        snapshot:
            CouncilVerificationSnapshot
    ) {

        this.snapshots.push(
            snapshot
        );

    }



    latest():

        CouncilVerificationSnapshot
        |
        undefined {

        return this.snapshots[
            this.snapshots.length - 1
        ];

    }



    history():

        CouncilVerificationSnapshot[] {

        return this.snapshots;

    }



}
