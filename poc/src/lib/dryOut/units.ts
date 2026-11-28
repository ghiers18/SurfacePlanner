// Unit conversions shared by the hourly model, the weather adapters and the UI.
// Pure, no I/O.

/**
 * Wind speed at 10 m → 2 m (FAO-56 Eq. 47).
 *   u₂ = u₁₀ · 4.87 / ln(67.8·10 − 5.42) ≈ 0.748·u₁₀
 */
export function windSpeed10mTo2m(u10: number): number {
  return (u10 * 4.87) / Math.log(67.8 * 10 - 5.42);
}

/** Shortwave irradiance W·m⁻² → MJ·m⁻²·h⁻¹. */
export function wm2ToMJPerHour(w: number): number {
  return w * 0.0036;
}

export function cToF(c: number): number {
  return (c * 9) / 5 + 32;
}

/** A temperature *difference* in °C → °F (no +32 offset). */
export function cDeltaToF(d: number): number {
  return (d * 9) / 5;
}
