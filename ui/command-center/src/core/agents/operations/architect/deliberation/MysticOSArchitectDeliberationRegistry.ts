import type {
    MysticOSDeliberationSession
} from "./MysticOSArchitectDeliberation";

export class MysticOSArchitectDeliberationRegistry {

    private readonly sessions =
        new Map<
            string,
            MysticOSDeliberationSession
        >();

    register(
        session:MysticOSDeliberationSession
    ){

        this.sessions.set(
            session.sessionId,
            session
        );

        return session;

    }

    get(
        sessionId:string
    ){

        return this.sessions.get(
            sessionId
        );

    }

    listByPair(
        pairId:string
    ){

        return [
            ...this.sessions.values()
        ].filter(
            session =>
                session.pairId ===
                pairId
        );

    }

}
