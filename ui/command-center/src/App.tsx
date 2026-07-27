// src/App.tsx


import {
    RuntimeDashboard
} from "./components/dashboard";



import {
    useKernelStatus
} from "./hooks/useKernelStatus";







function App() {



    const status =
        useKernelStatus();







    return (


        <RuntimeDashboard

            status={
                status
            }

        />


    );


}






export default App;