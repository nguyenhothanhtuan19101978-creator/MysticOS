// src/App.tsx

import {
    MysticOSFace
} from "./ui/face/MysticOSFace";

import {
    useKernelStatus
} from "./hooks/useKernelStatus";

import {
    MysticOSWorldComposition
} from "./ui/mystic-space/layout/MysticOSWorldComposition";


function App() {

    const status = useKernelStatus();

    return (
        <MysticOSFace>

            <div
                style={{
                    width: "100%",
                    height: "100vh",
                    overflow: "hidden",
                    position: "relative"
                }}
            >

                <MysticOSWorldComposition
                    status={status}
                />

            </div>

        </MysticOSFace>
    );
}


export default App;