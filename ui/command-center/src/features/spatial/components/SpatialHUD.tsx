import {
    useSpatial
} from "../../../core/spatial/SpatialContext";



export default function SpatialHUD(){



    const {
        currentSpace,
        history
    } = useSpatial();




    return (

        <div
            style={{
                position:"fixed",
                top:20,
                right:20,
                width:260,
                padding:20,
                borderRadius:16,
                background:
                "rgba(20,20,40,0.85)",
                color:"#fff",
                backdropFilter:
                "blur(10px)"
            }}
        >


            <h3>
                🌌 Current Space
            </h3>


            <p>
                {currentSpace}
            </p>



            <hr />



            <h4>
                🧭 Travel History
            </h4>



            {
                history.map(
                    (
                        item,
                        index
                    )=>(

                    <div
                        key={index}
                    >
                        • {item}
                    </div>

                    )
                )
            }



        </div>

    );


}