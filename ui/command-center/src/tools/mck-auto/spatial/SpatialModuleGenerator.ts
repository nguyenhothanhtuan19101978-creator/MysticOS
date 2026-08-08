import type {
    SpatialModuleTemplate
} from "./SpatialModuleTemplate";



export class SpatialModuleGenerator {


    generate(
        moduleName:
            string
    ):
        SpatialModuleTemplate {


        return {


            moduleName,


            contract:
`
export interface ${moduleName}Contract {

    active:boolean;

}
`,



            state:
`
export class ${moduleName}State {

}
`,



            adapter:
`
export class ${moduleName}Adapter {

}
`,



            test:
`
export class ${moduleName}Test {

}
`


        };

    }

}