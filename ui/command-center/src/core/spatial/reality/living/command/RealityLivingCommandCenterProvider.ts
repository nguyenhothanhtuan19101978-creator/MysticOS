import {
RealityLivingCommandCenterAdapter
}
from "./RealityLivingCommandCenterAdapter";



export class RealityLivingCommandCenterProvider {


    private adapter =
        new RealityLivingCommandCenterAdapter();



    provide(){

        return this.adapter.getState();

    }


}
