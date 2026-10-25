import {
    SpatialModuleGenerator
} from "../SpatialModuleGenerator";



export class SpatialModuleGeneratorTest {


    run(){


        const generator =
            new SpatialModuleGenerator();



        const result =
            generator.generate(
                "SpatialViewport"
            );



        return {


            success:
                !!result.moduleName,


            files:
                [
                    result.contract,
                    result.state,
                    result.adapter,
                    result.test
                ].length

        };


    }

}