import type {

    TempleSymbolContract

}
from "../contracts/TempleSymbolContract";



interface Props {


    symbol:

        TempleSymbolContract;

}



export function TempleSymbol({

    symbol

}:Props){



    if(!symbol.enabled){

        return null;

    }



    return (

        <div

            aria-label={
                symbol.label
            }


            style={{


                position:

                    "absolute",



                top:

                    "50%",



                left:

                    "50%",



                transform:

                    "translate(-50%, -50%)",



                width:

                    "180px",



                height:

                    "180px",



                borderRadius:

                    "50%",



                border:

                    `
                    1px solid
                    rgba(
                        ${symbol.color},
                        ${symbol.intensity}
                    )
                    `,



                boxShadow:

                    `
                    0 0 40px
                    rgba(
                        ${symbol.color},
                        ${symbol.intensity}
                    )
                    `,



                display:

                    "flex",



                alignItems:

                    "center",



                justifyContent:

                    "center",



                color:

                    `
                    rgb(
                        ${symbol.color}
                    )
                    `,



                letterSpacing:

                    "4px",



                fontSize:

                    "18px",



                userSelect:

                    "none"

            }}

        >

            {symbol.label}

        </div>

    );

}