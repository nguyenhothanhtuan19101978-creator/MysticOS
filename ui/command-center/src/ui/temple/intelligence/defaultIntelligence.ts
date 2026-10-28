import {

    TempleIntelligenceBinding

} from "./TempleIntelligenceBinding";





export const templeIntelligence =

new TempleIntelligenceBinding();





templeIntelligence.register({

    roomId:

        "thanh-long-duong",


    profile:{


        id:

            "alpha",


        name:

            "Thánh Long Đường",


        role:

            "Execution Intelligence",


        capability:

            "Decision Execution",


        runtime:

            "RuntimeDecisionAgent"


    }


});






templeIntelligence.register({

    roomId:

        "thanh-phung-duong",


    profile:{


        id:

            "beta",


        name:

            "Thánh Phụng Đường",


        role:

            "Operational Intelligence",


        capability:

            "Learning Operation",


        runtime:

            "LearningCycleManager"


    }


});