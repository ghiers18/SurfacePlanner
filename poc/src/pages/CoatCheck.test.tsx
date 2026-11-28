import { ThemeProvider } from "@mui/material/styles";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import CoatCheck from "./CoatCheck";
import { COAT_CHECK_FAQ } from "../constants/coatCheckCopy";
import { makeRead, makeResult } from "../test/cannedResult";
import { theme } from "../theme/theme";

import type { CoatCheckResult } from "../lib/coatCheck/types";

const renderPage = () =>
  render(
    <ThemeProvider theme={theme()}>
      <CoatCheck />
    </ThemeProvider>
  );

function mockFetch(status: number, body: unknown) {
  const spy = vi.fn(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", spy);
  return spy;
}

function setUrl(search: string) {
  window.history.replaceState(null, "", `/can-i-coat-my-court-today${search}`);
}

describe("CoatCheck page", () => {
  beforeEach(() => setUrl(""));
  afterEach(() => {
    vi.unstubAllGlobals();
    setUrl("");
  });

  it("renders the heading and all 5 FAQ questions", () => {
    renderPage();
    expect(
      screen.getByRole("heading", { level: 1, name: "Can I coat my court today?" })
    ).toBeInTheDocument();
    expect(COAT_CHECK_FAQ).toHaveLength(5);
    for (const item of COAT_CHECK_FAQ) {
      expect(screen.getByRole("heading", { name: item.question })).toBeInTheDocument();
    }
  });

  it("links to the guide and the waitlist", () => {
    renderPage();
    expect(
      screen.getByRole("link", { name: /how long after rain can you coat a tennis court/i })
    ).toHaveAttribute("href", "/guides/how-long-after-rain-to-coat-a-tennis-court");
    expect(screen.getByRole("link", { name: /join the waitlist/i })).toHaveAttribute(
      "href",
      "/#waitlist"
    );
  });

  it("?zip=60441 on load fetches once with that ZIP and shows the verdict", async () => {
    setUrl("?zip=60441");
    const spy = mockFetch(200, makeResult());
    renderPage();
    expect(await screen.findByTestId("status-word")).toHaveTextContent("Looks workable");
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith("/api/verdict?zip=60441");
    expect(screen.getByRole("textbox")).toHaveValue("60441");
  });

  it("shows 5 checklist rows and one outlook column per day", async () => {
    setUrl("?zip=60441");
    mockFetch(200, makeResult());
    renderPage();
    await screen.findByTestId("status-word");
    expect(screen.getAllByRole("img", { name: /^(pass|fail)$/ })).toHaveLength(5);
    expect(screen.getAllByTestId("outlook-day")).toHaveLength(3);
    expect(screen.getByText("Next 3 days")).toBeInTheDocument();
  });

  it("marks failing checklist rows", async () => {
    setUrl("?zip=60441");
    const result: CoatCheckResult = makeResult({
      now: makeRead({
        verdict: "not_workable",
        reasons: ["too_cold"],
        tempOk: false,
        dewPointOk: false,
      }),
      current: { tempC: 8, rhPct: 80, dewPointC: 4.5 },
    });
    mockFetch(200, result);
    renderPage();
    await screen.findByTestId("status-word");
    expect(screen.getAllByRole("img", { name: "fail" })).toHaveLength(2);
    expect(screen.getByText(/Air at least 50°F/)).toBeInTheDocument();
  });

  it("submitting the form fetches, updates the URL and disables the button while loading", async () => {
    let resolve!: (r: Response) => void;
    const spy = vi.fn(() => new Promise<Response>((r) => (resolve = r)));
    vi.stubGlobal("fetch", spy);
    renderPage();
    const user = userEvent.setup();
    await user.type(screen.getByRole("textbox"), "60441");
    await user.click(screen.getByRole("button", { name: "Check my ZIP" }));
    const busy = await screen.findByRole("button", { name: "Checking" });
    expect(busy).toBeDisabled();
    expect(window.location.search).toBe("?zip=60441");
    resolve(new Response(JSON.stringify(makeResult()), { status: 200 }));
    expect(await screen.findByTestId("status-word")).toBeInTheDocument();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("rejects a short ZIP without calling the API", async () => {
    const spy = mockFetch(200, makeResult());
    renderPage();
    const user = userEvent.setup();
    await user.type(screen.getByRole("textbox"), "604");
    await user.click(screen.getByRole("button", { name: "Check my ZIP" }));
    expect(await screen.findByText("Enter a 5-digit US ZIP code.")).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();
  });

  it("maps a 404 to the zip_not_found copy", async () => {
    setUrl("?zip=00000");
    mockFetch(404, { error: "zip_not_found" });
    renderPage();
    expect(await screen.findByText("We don't have that ZIP. Try one nearby.")).toBeInTheDocument();
    expect(screen.queryByTestId("status-word")).not.toBeInTheDocument();
  });

  it("maps a 429 and a network failure to the retry copy", async () => {
    setUrl("?zip=60441");
    mockFetch(429, {});
    const { unmount } = renderPage();
    expect(
      await screen.findByText("Couldn't reach the weather service. Try again in a minute.")
    ).toBeInTheDocument();
    unmount();

    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    renderPage();
    await waitFor(() =>
      expect(
        screen.getByText("Couldn't reach the weather service. Try again in a minute.")
      ).toBeInTheDocument()
    );
  });

  it("a degraded result shows Can't tell and hides the checklist and outlook", async () => {
    setUrl("?zip=60441");
    mockFetch(
      200,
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
    renderPage();
    expect(await screen.findByTestId("status-word")).toHaveTextContent("Can't tell");
    expect(screen.queryAllByTestId("outlook-day")).toHaveLength(0);
    expect(screen.queryAllByRole("img", { name: /^(pass|fail)$/ })).toHaveLength(0);
  });

  it("offers 'Was this right?' once per ZIP and posts the answer", async () => {
    setUrl("?zip=60441");
    const spy = vi.fn(async (url: string) =>
      url.startsWith("/api/feedback")
        ? new Response(null, { status: 204 })
        : new Response(JSON.stringify(makeResult()), { status: 200 })
    );
    vi.stubGlobal("fetch", spy);
    renderPage();
    await screen.findByTestId("status-word");
    await userEvent.setup().click(screen.getByRole("button", { name: "Yes" }));
    expect(await screen.findByText(/fix the dry-time math/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Yes" })).not.toBeInTheDocument();
    expect(spy).toHaveBeenCalledWith("/api/feedback", expect.objectContaining({ method: "POST" }));
  });

  it("shows the attributions and the estimated-sunshine note with a result", async () => {
    setUrl("?zip=60441");
    mockFetch(200, makeResult());
    renderPage();
    await screen.findByTestId("status-word");
    expect(screen.getByRole("link", { name: "WeatherAPI.com" })).toHaveAttribute(
      "href",
      "https://www.weatherapi.com/"
    );
    expect(screen.getByRole("link", { name: /GeoNames/ })).toHaveAttribute(
      "href",
      "https://www.geonames.org/"
    );
    expect(screen.getByText(/We estimate sunshine from forecast cloud cover/)).toBeInTheDocument();
  });
});
