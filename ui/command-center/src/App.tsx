// src/App.tsx


import {
    SystemStatusPanel
} from "./components/status";


import {
    useKernelStatus
} from "./hooks/useKernelStatus";





function App() {


    const status =
        useKernelStatus();





    return (


        <div
            style={{
                minHeight: "100vh",
                padding: "40px",
                fontFamily: "system-ui"
            }}
        >


            <SystemStatusPanel

                status={
                    status
                }

            />


        </div>


    );


}





export default App;