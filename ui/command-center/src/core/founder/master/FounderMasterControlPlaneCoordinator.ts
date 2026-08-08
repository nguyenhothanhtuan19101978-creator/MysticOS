import type {
    FounderControlRequest,
    FounderControlState
} from "./FounderMasterControlPlaneContract";



export class FounderMasterControlPlaneCoordinator {



    coordinate(

        request:
            FounderControlRequest

    ):
        FounderControlState {


        const status =

            request.founderConfirmed

                ? "STABLE"

                : "WARNING";



        return {


            activeDomain:
                request.domain,


            authority:
                "FOUNDER",


            governanceStatus:
                status,


            timestamp:
                Date.now()
        };
    }
}