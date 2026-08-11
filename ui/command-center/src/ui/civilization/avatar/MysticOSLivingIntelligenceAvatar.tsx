import {
    IntelligenceCoreNode
}
from "./IntelligenceCoreNode";


import {
    IntelligencePresenceAura
}
from "./IntelligencePresenceAura";


export function MysticOSLivingIntelligenceAvatar() {


    return (

        <section
            data-testid="living-intelligence-avatar"
        >

            <IntelligenceCoreNode />

            <IntelligencePresenceAura />

        </section>

    );

}
