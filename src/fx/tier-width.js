// Width of a skill's effect by its tier (bậc): the higher the tier, the wider the effect.
// Visual only: damage, timing and the hit area do not change.
// The factors are a proposal, not measured. Skills without a tier keep width 1.
export const TIER_WIDTH = { 'so-cap': 1, 'trung-cap': 1.25, 'bac-thay': 1.6 };

export const tierWidth = (move) => TIER_WIDTH[move?.tier] ?? 1;
