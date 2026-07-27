// src/App.tsx


import {
    SystemStatusPanel
} from "./components/status";




function App() {


    const status = {


        online:
            true,


        health:
            "HEALTHY",


        lifecycle:
            "RUNNING",


        uptime:
            0,


        services:
            [],


        timestamp:
            Date.now()


    };





    return (


        <div
            style={{
                minHeight:"100vh",
                padding:"40px",
                fontFamily:"system-ui"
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