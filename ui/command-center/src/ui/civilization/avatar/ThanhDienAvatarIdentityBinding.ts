/**
 * MCK-CONSCIOUSNESS-127.31
 *
 * THÁNH ĐIỆN Avatar Identity Binding
 *
 * Responsibility:
 * Connect avatar surface with identity presentation.
 *
 * Governance:
 *
 * - Presentation binding only
 * - No identity mutation
 * - No runtime authority
 */


import {
    THANH_DIEN_IDENTITY
}
from "../identity/ThanhDienIdentityLabel";


export interface ThanhDienAvatarIdentityBinding {


    readonly identityName:string;


    readonly identityTitle:string;


    readonly resonanceLabel:string;

}



export function bindThanhDienAvatarIdentity():

ThanhDienAvatarIdentityBinding {


    return {


        identityName:
            THANH_DIEN_IDENTITY.fullName,


        identityTitle:
            THANH_DIEN_IDENTITY.title,


        resonanceLabel:
            "THÁNH ĐIỆN AVATAR RESONANCE"


    };

}