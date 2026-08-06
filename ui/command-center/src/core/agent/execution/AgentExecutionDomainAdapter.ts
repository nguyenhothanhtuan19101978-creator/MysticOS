import type { AgentDomainAdapter }
    from "../domain/adoption/AgentDomainAdapter";

import type { AgentDomainMetadata }
    from "../domain/AgentDomainMetadata";

import { AgentExecutionDomainMetadata }
    from "./AgentExecutionDomainMetadata";

export class AgentExecutionDomainAdapter
    implements AgentDomainAdapter {

    metadata():
        AgentDomainMetadata {

        return AgentExecutionDomainMetadata;

    }

}