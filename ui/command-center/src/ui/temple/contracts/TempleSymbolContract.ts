export type TempleSymbolType =

    | "SEAL"

    | "CORE"

    | "MARK";



export type TempleSymbolState =

    | "CALM"

    | "AWARE"

    | "ACTIVE";



/**
 * Symbol nguyên bản của Thánh Điện
 * dùng cho thư viện biểu tượng nền
 */
export interface TempleSymbolDefinition {


    symbol:

        string;



    meaning:

        string;



    state:

        TempleSymbolState;

}



/**
 * Symbol runtime hiển thị trong MysticTemple
 */
export interface TempleSymbolContract {


    id:

        string;



    type:

        TempleSymbolType;



    symbol:

        string;



    label:

        string;



    meaning:

        string;



    state:

        TempleSymbolState;



    color:

        string;



    intensity:

        number;



    enabled:

        boolean;

}
