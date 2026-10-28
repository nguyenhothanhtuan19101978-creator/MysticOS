import type { ReactNode } from "react";

import "./MysticOSScreen.css";


export interface MysticOSScreenProps {

    children?: ReactNode;

}


export function MysticOSScreen(
    {
        children
    }: MysticOSScreenProps
){

    return (

        <div className="mystic-screen">


            <header className="mystic-header">

                <h1>
                    MysticOS Command Center
                </h1>

                <span>
                    Reconstruction Mode
                </span>

            </header>



            <main className="mystic-surface">


                {
                    children
                    ??
                    (

                        <div className="surface-placeholder">

                            Reality Surface Offline

                        </div>

                    )
                }


            </main>



            <footer className="mystic-footer">

                System Baseline:
                ab9f12e2

            </footer>


        </div>

    );

}