export default function MysticUniverse() {


    const universe = {

        name:
        "MysticOS Universe",

        status:
        "ONLINE",

        spaces:[
            "MysticOS Command Center"
        ]

    };


    return (

        <div>

            <h1>
                🌌 MysticOS Universe
            </h1>


            <h2>
                Status: {universe.status}
            </h2>


            <p>
                World:
                {universe.name}
            </p>


            <h3>
                Spaces
            </h3>


            <ul>

                {
                    universe.spaces.map(
                        space =>
                        <li key={space}>
                            🏛 {space}
                        </li>
                    )
                }

            </ul>


        </div>

    );

}