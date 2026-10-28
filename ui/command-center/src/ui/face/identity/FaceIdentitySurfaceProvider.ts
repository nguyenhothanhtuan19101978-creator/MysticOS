import type {
    FaceIdentitySurfaceContract
} from "./contracts/FaceIdentitySurfaceContract";

export class FaceIdentitySurfaceProvider {

    provide(
        shellId: string
    ): FaceIdentitySurfaceContract {

        return {

            surfaceId:
                "mysticos-face-identity",

            shellId,

            title:
                "MysticOS",

            subtitle:
                "Mystic Operating System",

            state:
                "visible",

            constitutionBoundary:
                "preserved"

        };

    }

}
