export class BrowserRealityDiagnosis {


analyze(evidence:any){


return {


consoleErrors:
evidence.errors.length,


consoleWarnings:
evidence.warnings.length,


runtimeHealthy:

evidence.errors.length === 0


};


}


}

