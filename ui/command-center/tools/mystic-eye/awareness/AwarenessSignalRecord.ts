export interface AwarenessSignalRecord {

    source:
        "MYSTIC_EYE";

    type:
        "AWARENESS_SIGNAL_RECORD";

    timestamp:
        string;

    signal:
        Record<string, unknown>;

    authority:
        "PERCEPTION_ONLY";

}