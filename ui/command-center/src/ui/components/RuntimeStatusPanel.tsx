// src/ui/components/RuntimeStatusPanel.tsx


import {

    useRuntimeStatus

}

from "../hooks/useRuntimeStatus";



export function RuntimeStatusPanel(){



    const status =

        useRuntimeStatus();



    return (

        <div>


            <h2>
                🌌 MysticOS Runtime
            </h2>


            <p>
                System:
                {status.system}
            </p>


            <p>
                Status:
                🟢 {status.status}
            </p>


            <p>
                Kernel:
                {status.kernel}
            </p>


            <p>
                Worlds:
                {status.worlds}
            </p>


            <p>
                Agents:
                {status.agents}
            </p>


            <p>
                Health:
                {status.health}
            </p>


            <p>
                Version:
                {status.version}
            </p>


        </div>

    );


}