export interface MysticOSRealmPortalIdentity {

    realmId:string;

    title:string;

    symbol:string;

    description:string;

}


export const defaultRealmPortalIdentity =
(
    realmId:string
):MysticOSRealmPortalIdentity => {

    return {

        realmId,

        title:
            "Mystic Realm",

        symbol:
            "✦",

        description:
            "Living spatial reality boundary"

    };

};