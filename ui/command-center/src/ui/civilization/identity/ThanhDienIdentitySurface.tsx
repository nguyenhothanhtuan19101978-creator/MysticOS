/**
 * MCK-CONSCIOUSNESS-127.30
 *
 * THÁNH ĐIỆN Identity Surface
 *
 * Responsibility:
 * Render civilization identity.
 *
 * Governance:
 * - Visual only
 * - No runtime mutation
 */


import {
    THANH_DIEN_IDENTITY
}
from "./ThanhDienIdentityLabel";



export function ThanhDienIdentitySurface(){

    return (

        <section
            data-testid="thanh-dien-identity-surface"
            className="thanh-dien-identity-surface"
        >

            <h1>
                {THANH_DIEN_IDENTITY.shortName}
            </h1>


            <h2>
                {THANH_DIEN_IDENTITY.fullName}
            </h2>


            <p>
                {THANH_DIEN_IDENTITY.title}
            </p>


        </section>

    );

}