/**
 * MysticOS Architecture Dashboard
 *
 * Recommendation List
 *
 * MCK-019.C.6.6.2.1
 */


interface Props {

    items:string[];

}



export default function RecommendationList(
    {
        items
    }:Props
){

    return (

        <div
            style={{
                padding:"16px",
                border:"1px solid #444",
                borderRadius:"12px"
            }}
        >

            <h3>
                Recommendations
            </h3>


            {
                items.length === 0

                ?

                <div>
                    No recommendations
                </div>

                :

                <ul>

                {
                    items.map(
                        (
                            item,
                            index
                        )=>(

                            <li
                                key={index}
                            >
                                {item}
                            </li>

                        )
                    )
                }

                </ul>

            }


        </div>

    );

}