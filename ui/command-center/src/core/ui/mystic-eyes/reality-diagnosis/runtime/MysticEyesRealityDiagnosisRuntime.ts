import {

MysticEyesRealityDiagnosisEngine

}
from "../engine/MysticEyesRealityDiagnosisEngine";


import {

MysticRealityReportGenerator

}
from "../report/MysticRealityReportGenerator";



export class MysticEyesRealityDiagnosisRuntime {


engine =
new MysticEyesRealityDiagnosisEngine();



report =
new MysticRealityReportGenerator();



execute(evidence:any){


const result =

this.engine.diagnose(

evidence

);



return this.report.generate(

result

);



}


}

