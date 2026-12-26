// Bounds for stored integer fields. Generous versus real play values, but they keep
// typed extremes (negative / huge) from reaching the DB as raw integer-overflow errors
// or leaving derived values such as experience_points inconsistent on reload.
export const ABILITY_VALUE_MAX = 999;
export const ABILITY_MODIFIER_MAX = 999;
export const EXPERIENCE_POINTS_MAX = 999999;

export function clampInteger(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min > 0 ? min : 0;
  return Math.min(max, Math.max(min, Math.trunc(number)));
}

export function calculateFinalValue(currentValue = 0, modifier = 0) {
  return clampInteger(currentValue, 0, ABILITY_VALUE_MAX) +
    clampInteger(modifier, -ABILITY_MODIFIER_MAX, ABILITY_MODIFIER_MAX);
}

export function calculateAbilityFinals({
  abilities = [],
  values = {},
  cs = {}
} = {}) {
  const result = {};
  for (const [key] of abilities) {
    const value = values[key] || {};
    result[key] = calculateFinalValue(value.current, value.modifier);
    result[`${key}-control`] = calculateFinalValue(value.controlCurrent, value.controlModifier);
  }
  result.cs = calculateFinalValue(cs.current, cs.modifier);
  return result;
}

function toInteger(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.trunc(number) : 0;
}

// CS (combat speed), shared by the PC and mobile editors.
// reason / passion / life are the current values without the gear modifier, like the character-sheets
// editor; gear that changes CS itself goes into the CS modifier.
// base: floor((reason + passion + life) / 2), shown read-only.
// final: max(0, base + modifier).
// storedBase: the value saved as cs_base, so that cs_base + cs_gear === final.
export function calculateCombatSpeed({ reason = 0, passion = 0, life = 0, modifier = 0 } = {}) {
  const base = Math.floor((clampInteger(reason, -ABILITY_VALUE_MAX, ABILITY_VALUE_MAX) + clampInteger(passion, -ABILITY_VALUE_MAX, ABILITY_VALUE_MAX) + clampInteger(life, -ABILITY_VALUE_MAX, ABILITY_VALUE_MAX)) / 2);
  const normalizedModifier = clampInteger(modifier, -ABILITY_MODIFIER_MAX, ABILITY_MODIFIER_MAX);
  const final = Math.max(0, base + normalizedModifier);
  return { base, modifier: normalizedModifier, final, storedBase: final - normalizedModifier };
}
