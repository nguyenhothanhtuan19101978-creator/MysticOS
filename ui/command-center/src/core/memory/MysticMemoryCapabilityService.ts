import {
  MysticCapabilityCatalog,
} from "./MysticCapabilityCatalog";


export class MysticMemoryCapabilityService {


  getCapabilities() {

    return [
      ...MysticCapabilityCatalog,
    ];

  }


}