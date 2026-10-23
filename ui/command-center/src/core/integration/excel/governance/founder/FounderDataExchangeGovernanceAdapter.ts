import { FounderDataExchangeGovernanceSurface } from "./FounderDataExchangeGovernanceSurface";


export class FounderDataExchangeGovernanceAdapter {


  createSurface(){

    return new FounderDataExchangeGovernanceSurface({

  exchangeStatus: "IDLE",

  visibleDomains: [],

  evidenceCount: 0,

  lastSync: new Date().toISOString(),

  governanceStatus: "VALID"

});

  }

}

