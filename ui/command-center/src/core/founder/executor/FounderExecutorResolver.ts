import { FounderExecutorRegistry }
from "./FounderExecutorRegistry";

import type { FounderExecutorContract }
from "./FounderExecutorContract";


export class FounderExecutorResolver {

    static resolve(
        id: string
    ): FounderExecutorContract | undefined {

        return FounderExecutorRegistry.get(id);

    }

}
