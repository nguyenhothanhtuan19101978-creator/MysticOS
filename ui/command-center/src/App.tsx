import {
    MysticOSSpatialCompositionRoot
} from "./ui/mystic-space/layout/MysticOSSpatialCompositionRoot";
import { ZaloLoginControl } from "./features/zalo-auth/ZaloLoginControl";

export default function App() {
    return (
        <>
            <MysticOSSpatialCompositionRoot />
            <ZaloLoginControl />
        </>
    );
}
