import type { MysticPlugin }
from "../../core/plugins";

export const RevenuePlugin: MysticPlugin = {

    id:"revenue",

    version:"1.0.0",

    start() {

        console.log(
            "Revenue Plugin ONLINE"
        );

    },

    stop() {

        console.log(
            "Revenue Plugin OFFLINE"
        );

    }

};