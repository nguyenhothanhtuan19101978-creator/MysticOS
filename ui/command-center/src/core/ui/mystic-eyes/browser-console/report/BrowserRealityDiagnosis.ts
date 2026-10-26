export class BrowserRealityDiagnosis {


analyze(evidence:{ errors: { length: unknown }; warnings: { length: unknown } }){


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

