import type { ReactNode } from "react";

import "./FaceLayout.css";

interface FaceLayoutProps {
    children: ReactNode;
}

export function FaceLayout(
    {
        children
    }: FaceLayoutProps
) {

    return (
        <main className="mystic-face">

            <header className="mystic-face__identity">

                <div className="mystic-face__brand">

                    <div
                        className="mystic-face__emblem"
                        aria-hidden="true"
                    >
                        ✦
                    </div>

                    <div>

                        <div className="mystic-face__title">
                            MYSTICOS
                        </div>

                        <div className="mystic-face__subtitle">
                            Mystic Temple · Living World
                        </div>

                    </div>

                </div>

                <div className="mystic-face__presence">

                    <span
                        className="mystic-face__presence-dot"
                        aria-hidden="true"
                    />

                    Presence Active

                </div>

            </header>

            <section
                className="mystic-face__world"
                aria-label="MysticOS Living World"
            >
                {children}
            </section>

            <footer className="mystic-face__status">

                <span className="mystic-face__status-item">
                    Reality <strong>LIVE</strong>
                </span>

                <span className="mystic-face__status-item">
                    Intelligence <strong>ONLINE</strong>
                </span>

                <span className="mystic-face__status-item">
                    Governance <strong>ACTIVE</strong>
                </span>

            </footer>

        </main>
    );
}
