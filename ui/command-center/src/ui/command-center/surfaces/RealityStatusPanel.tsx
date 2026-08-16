interface RealityStatusPanelProps {

    realityState: string;

    runtimeState: string;

    constitutionState: string;

}



export function RealityStatusPanel(
{
    realityState,
    runtimeState,
    constitutionState

}: RealityStatusPanelProps) {


    return (

        <article
            className="reality-panel"
        >

            <h2>
                MYSTIC REALITY
            </h2>


            <div>

                State:

                <strong>
                    {realityState}
                </strong>

            </div>



            <div>

                Constitution:

                <strong>
                    {constitutionState}
                </strong>

            </div>



            <div>

                Runtime:

                <strong>
                    {runtimeState}
                </strong>

            </div>


        </article>

    );

}