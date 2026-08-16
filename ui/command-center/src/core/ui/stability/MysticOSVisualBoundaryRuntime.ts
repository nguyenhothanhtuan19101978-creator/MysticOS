import type {
    MysticOSVisualBoundaryRuntimeContract,
    MysticOSVisualBoundaryRule,
    MysticOSVisualLayer
} from "./MysticOSVisualBoundaryRuntimeContract";


const RULES: Record<
    MysticOSVisualLayer,
    MysticOSVisualBoundaryRule
> = {

    reality: {
        layer: "reality",
        zIndex: 0,
        pointerEvents: "none",
        isolated: true
    },

    runtime: {
        layer: "runtime",
        zIndex: 10,
        pointerEvents: "none",
        isolated: true
    },

    founder: {
        layer: "founder",
        zIndex: 40,
        pointerEvents: "auto",
        isolated: true
    },

    temple: {
        layer: "temple",
        zIndex: 100,
        pointerEvents: "auto",
        isolated: true
    }

};


const PRIORITY: Record<
    MysticOSVisualLayer,
    number
> = {

    reality: 0,
    runtime: 10,
    founder: 40,
    temple: 100

};


export const MysticOSVisualBoundaryRuntime:
    MysticOSVisualBoundaryRuntimeContract = {

    getRule(layer) {

        return {
            ...RULES[layer]
        };

    },


    canOverlay(source, target) {

        return PRIORITY[source] >
            PRIORITY[target];

    }

};
