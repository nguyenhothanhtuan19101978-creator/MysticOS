import type {
 FounderIntelligenceSignal
} from "./FounderIntelligenceSignal";


export class FounderEyeBridge {


collect(
 inputs: FounderIntelligenceSignal[]
): FounderIntelligenceSignal[] {

 return inputs;

}



createSignal(
 payload: FounderIntelligenceSignal
): FounderIntelligenceSignal {


 return {

   ...payload,

 };

}


}