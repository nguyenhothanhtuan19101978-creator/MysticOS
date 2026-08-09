import {
    useEffect,
    useState
}
from "react";


import {
    getMysticSpatialData
}
from "../providers/MysticSpatialDataProvider";



export function useMysticSpatialState(){


    const [
        spatial,
        setSpatial
    ] = useState(
        () =>
            getMysticSpatialData()
    );



    useEffect(()=>{


        const interval =
            setInterval(()=>{


                setSpatial(
                    getMysticSpatialData()
                );


            },1000);



        return ()=>{

            clearInterval(
                interval
            );

        };


    },[]);



    return spatial;

}