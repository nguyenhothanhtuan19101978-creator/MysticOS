import type {
    StrategicAwarenessIntelligenceSurface,
    StrategicAwarenessIntelligenceSurfaceProvider
} from "../../../core/world/constitution/StrategicAwarenessIntelligenceSurfaceContract";



export interface StrategicAwarenessIntelligenceSurfaceBinding {


    resolve():
    StrategicAwarenessIntelligenceSurface;


}



export class StrategicAwarenessIntelligenceSurfaceBindingImpl
implements StrategicAwarenessIntelligenceSurfaceBinding {


    private readonly provider:
    StrategicAwarenessIntelligenceSurfaceProvider;


    constructor(
        provider:
        StrategicAwarenessIntelligenceSurfaceProvider
    ){

        this.provider = provider;

    }



    resolve():
    StrategicAwarenessIntelligenceSurface {

        return this.provider.getSurface();

    }

}



export function createStrategicAwarenessIntelligenceSurfaceBinding(
    provider:
    StrategicAwarenessIntelligenceSurfaceProvider
):
StrategicAwarenessIntelligenceSurfaceBinding {


    return new StrategicAwarenessIntelligenceSurfaceBindingImpl(
        provider
    );


}
