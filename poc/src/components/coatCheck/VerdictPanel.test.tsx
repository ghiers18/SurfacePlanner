import { ThemeProvider } from "@mui/material/styles";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import VerdictPanel from "./VerdictPanel";
import { HOT_SURFACE_CAUTION, SHORT_DISCLAIMER } from "../../constants/coatCheckCopy";
import { makeRead, makeResult, makeWindow } from "../../test/cannedResult";
import { theme } from "../../theme/theme";

import type { CoatCheckResult } from "../../lib/coatCheck/types";

const renderPanel = (result: CoatCheckResult) =>
  render(
    <ThemeProvider theme={theme()}>
      <VerdictPanel result={result} />
    </ThemeProvider>
  );

describe("VerdictPanel", () => {
  it("workable + daylight → LOOKS WORKABLE", () => {
    renderPanel(makeResult());
    expect(screen.getByTestId("status-word")).toHaveTextContent("Looks workable");
    expect(screen.getByText("Conditions look good right now.")).toBeInTheDocument();
  });

  it("workable but still drying within 2 h → says when it should be dry", () => {
    renderPanel(
      makeResult({
        dryHoursFromNow: 1.5,
        dryBy: "2026-06-10T17:00:00.000Z", // noon CDT
      })
    );
    expect(screen.getByText("Should be dry by 12 PM.")).toBeInTheDocument();
  });

  it("workable + night → Not now with the next window", () => {
    renderPanel(makeResult({ isDaylightNow: false }));
    expect(screen.getByTestId("status-word")).toHaveTextContent("Not now");
    expect(screen.getByText("It's dark. Conditions are fine otherwise.")).toBeInTheDocument();
    expect(screen.getByText("Next window: Wed 10 AM to 3 PM, 5 hours.")).toBeInTheDocument();
  });

  it("marginal + surface_wet → Almost with the estimated dry-by time", () => {
    renderPanel(
      makeResult({
        now: makeRead({ verdict: "marginal", reasons: ["surface_wet"], surfaceDry: false }),
        dryHoursFromNow: 4,
        dryBy: "2026-06-10T19:00:00.000Z", // 2 PM CDT
      })
    );
    expect(screen.getByTestId("status-word")).toHaveTextContent("Almost");
    expect(screen.getByText("Still drying. Should be dry by 2 PM.")).toBeInTheDocument();
  });

  it("not_workable + too_cold → the too-cold sentence, Not today when no window today", () => {
    renderPanel(
      makeResult({
        now: makeRead({ verdict: "not_workable", reasons: ["too_cold"], tempOk: false }),
        nextWindow: makeWindow({
          start: "2026-06-12T15:00:00.000Z",
          end: "2026-06-12T20:00:00.000Z",
        }),
      })
    );
    expect(screen.getByTestId("status-word")).toHaveTextContent("Not today");
    expect(screen.getByText("Too cold to coat. Acrylic needs 50°F and climbing.")).toBeInTheDocument();
    expect(screen.getByText("Next window: Fri 10 AM to 3 PM, 5 hours.")).toBeInTheDocument();
  });

  it("not_workable with a window later today → Not yet", () => {
    renderPanel(
      makeResult({
        now: makeRead({ verdict: "not_workable", reasons: ["precipitating"], notPrecipitating: false }),
        nextWindow: makeWindow({
          start: "2026-06-10T19:00:00.000Z",
          end: "2026-06-10T22:00:00.000Z",
          hours: 3,
        }),
      })
    );
    expect(screen.getByTestId("status-word")).toHaveTextContent("Not yet");
    expect(screen.getByText("It's raining.")).toBeInTheDocument();
    expect(screen.getByText("Next window: Wed 2 PM to 5 PM, 3 hours.")).toBeInTheDocument();
  });

  it("no next window → 'no window in the next 3 days'", () => {
    renderPanel(
      makeResult({
        now: makeRead({ verdict: "not_workable", reasons: ["too_cold"], tempOk: false }),
        nextWindow: null,
      })
    );
    expect(screen.getByText("No window in the next 3 days.")).toBeInTheDocument();
  });

  it("unknown → Can't tell", () => {
    renderPanel(
      makeResult({
        degraded: true,
        now: makeRead({ verdict: "unknown", reasons: ["data_unavailable"] }),
        days: [],
        nextWindow: null,
        dryBy: null,
        dryHoursFromNow: null,
        current: null,
        weatherSource: null,
      })
    );
    expect(screen.getByTestId("status-word")).toHaveTextContent("Can't tell");
    expect(
      screen.getByText("We couldn't get weather for this ZIP right now. Try again in a few minutes.")
    ).toBeInTheDocument();
  });

  it("shows the partial-coverage caveat when cureCoverageHours < 24", () => {
    renderPanel(makeResult({ nextWindow: makeWindow({ cureCoverageHours: 14 }) }));
    expect(
      screen.getByText(/We can only see 14 of the 24 dry hours it needs\. Check again tomorrow\./)
    ).toBeInTheDocument();
  });

  it("omits the caveat for a full 24 h of coverage", () => {
    renderPanel(makeResult());
    expect(screen.queryByText(/We can only see/)).not.toBeInTheDocument();
  });

  it("shows the hot-surface caution only when flagged", () => {
    const { unmount } = renderPanel(makeResult({ hotSurfaceCaution: true }));
    expect(screen.getByText(HOT_SURFACE_CAUTION)).toBeInTheDocument();
    unmount();
    renderPanel(makeResult());
    expect(screen.queryByText(HOT_SURFACE_CAUTION)).not.toBeInTheDocument();
  });

  it("always shows the short disclaimer, the place line and the forecast time", () => {
    renderPanel(makeResult());
    expect(screen.getByText(SHORT_DISCLAIMER)).toBeInTheDocument();
    expect(screen.getByText(/Near the center of 60441 · Lockport, IL/)).toBeInTheDocument();
    expect(screen.getByText("Forecast as of 10:42 AM CDT")).toBeInTheDocument();
  });
});
