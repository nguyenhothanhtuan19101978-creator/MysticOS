import type { RegionalLotteryDraw, TwoDigitProjection } from "../contracts/RegionalLotteryContracts";

/**
 * Projects the last two digits from every published prize result.
 * The source draw is never mutated and leading zeroes are preserved.
 */
export function projectTwoDigitResults(draw: RegionalLotteryDraw): TwoDigitProjection[] {
    return draw.results.map(result => {
        if (!/^\d{2,}$/.test(result.value)) {
            throw new Error("Prize result " + result.resultId + " must contain at least two digits.");
        }
        return {
            drawId: draw.drawId,
            regionId: draw.regionId,
            drawDate: draw.drawDate,
            ...(draw.stationId ? { stationId: draw.stationId } : {}),
            resultId: result.resultId,
            tierId: result.tierId,
            ordinal: result.ordinal,
            value: result.value.slice(-2)
        };
    });
}
