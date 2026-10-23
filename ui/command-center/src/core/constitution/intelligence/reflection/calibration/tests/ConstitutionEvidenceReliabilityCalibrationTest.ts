import {

    ConstitutionEvidenceReliabilityCalibrationEngine

} from "../ConstitutionEvidenceReliabilityCalibrationEngine";



export class ConstitutionEvidenceReliabilityCalibrationTest {



    run(){


        const engine =

            new ConstitutionEvidenceReliabilityCalibrationEngine();





        const result =

            engine.calibrate(

                "EVIDENCE-001",

                0.9

            );





        return {


            success:

                result.reliability === "HIGH",


            confidence:

                result.calibratedConfidence

        };

    }

}