// Hourly solar radiation estimate from cloud cover (FAO-56 chapter 3). Pure, no I/O.
//
// Needed because WeatherAPI.com's free plan has no shortwave radiation field. Eqs. 23-25, 32
// and 35 are FAO-56 as published; the hourly extraterrestrial radiation is Eq. 28 over one
// hour. Cloud fraction stands in for (1 − sunshine fraction), and a daily-calibrated
// Ångström relation is applied hourly — both approximations, disclosed in the UI.
// See docs/plan-zip-tool.md §6.2a.

const GSC_MJ_PER_M2_MIN = 0.082;
const MS_PER_HOUR = 3_600_000;
const MJ_PER_M2_H_PER_WM2 = 0.0036;

/** Day of year (1..366) of the UTC date containing `ms`. */
function dayOfYearUtc(ms: number): number {
  const d = new Date(ms);
  return Math.floor(
    (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) -
      Date.UTC(d.getUTCFullYear(), 0, 0)) /
      86_400_000
  );
}

/** Wrap an hour angle (rad) into [−π, π). */
function wrapHourAngle(w: number): number {
  const twoPi = 2 * Math.PI;
  return ((((w + Math.PI) % twoPi) + twoPi) % twoPi) - Math.PI;
}

/**
 * Extraterrestrial radiation Ra over the hour [start, start+1h), MJ·m⁻²·h⁻¹
 * (FAO-56 Eq. 28, hourly form). Longitude is east-positive.
 */
export function extraterrestrialRadiationHourly(
  startIso: string,
  latDeg: number,
  lonDeg: number
): number {
  const startMs = Date.parse(startIso);
  const midMs = startMs + MS_PER_HOUR / 2;
  const J = dayOfYearUtc(midMs);
  const phi = (latDeg * Math.PI) / 180;

  const dr = 1 + 0.033 * Math.cos((2 * Math.PI * J) / 365); // Eq. 23
  const delta = 0.409 * Math.sin((2 * Math.PI * J) / 365 - 1.39); // Eq. 24
  const arg = Math.min(1, Math.max(-1, -Math.tan(phi) * Math.tan(delta)));
  const omegaS = Math.acos(arg); // Eq. 25

  const b = (2 * Math.PI * (J - 81)) / 364; // Eq. 33
  const sc = 0.1645 * Math.sin(2 * b) - 0.1255 * Math.cos(b) - 0.025 * Math.sin(b); // Eq. 32

  const mid = new Date(midMs);
  const tUtc = mid.getUTCHours() + mid.getUTCMinutes() / 60 + mid.getUTCSeconds() / 3600;
  // Eq. 31 with Lz = 0 (UTC) and Lm = −lonDeg → 0.06667·(Lz − Lm) = lonDeg/15.
  const omega = wrapHourAngle((Math.PI / 12) * (tUtc + lonDeg / 15 + sc - 12));

  const omega1 = Math.max(-omegaS, Math.min(omegaS, omega - Math.PI / 24));
  const omega2 = Math.max(-omegaS, Math.min(omegaS, omega + Math.PI / 24));
  if (omega1 >= omega2) return 0;

  const ra =
    ((12 * 60) / Math.PI) *
    GSC_MJ_PER_M2_MIN *
    dr *
    ((omega2 - omega1) * Math.sin(phi) * Math.sin(delta) +
      Math.cos(phi) * Math.cos(delta) * (Math.sin(omega2) - Math.sin(omega1)));
  return Math.max(0, ra);
}

/**
 * Estimated shortwave irradiance (W·m⁻²) for the hour from cloud cover.
 *   Rs = (a + b·(1 − c)) · Ra     (FAO-56 Eq. 35; clear sky 0.75·Ra, overcast 0.25·Ra)
 */
export function estimateShortwaveWm2(
  startIso: string,
  latDeg: number,
  lonDeg: number,
  cloudFrac: number,
  angstromA: number,
  angstromB: number
): number {
  const c = Math.min(1, Math.max(0, cloudFrac));
  const ra = extraterrestrialRadiationHourly(startIso, latDeg, lonDeg);
  const rs = (angstromA + angstromB * (1 - c)) * ra;
  return Math.max(0, rs) / MJ_PER_M2_H_PER_WM2;
}
