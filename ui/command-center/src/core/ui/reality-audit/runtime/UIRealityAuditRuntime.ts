import {
UISurfaceScanner
}
from "../scanner/UISurfaceScanner";


import {
ComponentRealityMapper
}
from "../scanner/ComponentRealityMapper";


import {
RealityGapAnalyzer
}
from "../analysis/RealityGapAnalyzer";


export class UIRealityAuditRuntime {


scanner =
new UISurfaceScanner();


mapper =
new ComponentRealityMapper();


analyzer =
new RealityGapAnalyzer();



audit(surface:string){


const scan =
this.scanner.scan(surface);


const mapping =
this.mapper.map(surface);


const gap =
this.analyzer.analyze(mapping);



return {


scan,

mapping,

gap


};


}


}
