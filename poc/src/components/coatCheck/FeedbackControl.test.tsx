import { useState } from "react";

import { ThemeProvider } from "@mui/material/styles";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import FeedbackControl from "./FeedbackControl";
import { FEEDBACK } from "../../constants/coatCheckCopy";
import { makeResult } from "../../test/cannedResult";
import { theme } from "../../theme/theme";

function Harness() {
  const [sent, setSent] = useState(false);
  return <FeedbackControl result={makeResult()} sent={sent} onSent={() => setSent(true)} />;
}

const renderControl = () =>
  render(
    <ThemeProvider theme={theme()}>
      <Harness />
    </ThemeProvider>
  );

function mockFetch(status = 204) {
  const spy = vi.fn(async () => new Response(null, { status }));
  vi.stubGlobal("fetch", spy);
  return spy;
}

function sentBody(spy: ReturnType<typeof mockFetch>) {
  const [url, init] = spy.mock.calls[0] as unknown as [string, RequestInit];
  return { url, init, body: JSON.parse(init.body as string) };
}

describe("FeedbackControl", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("Yes posts immediately and shows the thanks text", async () => {
    const spy = mockFetch();
    renderControl();
    await userEvent.setup().click(screen.getByRole("button", { name: "Yes" }));
    expect(await screen.findByText(FEEDBACK.thanks)).toBeInTheDocument();
    const { url, init, body } = sentBody(spy);
    expect(url).toBe("/api/feedback");
    expect(init.method).toBe("POST");
    expect(body).toMatchObject({
      zip: "60441",
      answer: "yes",
      shown: {
        verdict: "workable",
        reasons: [],
        currentFilmMm: 0,
        dryHoursFromNow: 0,
        nextWindowStart: "2026-06-10T15:00:00.000Z",
        profileId: "acrylic-hard-court",
      },
    });
    expect(body).not.toHaveProperty("observed");
    expect(screen.queryByRole("button", { name: "Yes" })).not.toBeInTheDocument();
  });

  it("No shows the four chips; choosing one and Send posts observed + comment", async () => {
    const spy = mockFetch();
    renderControl();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "No" }));
    for (const label of Object.values(FEEDBACK.observed)) {
      expect(screen.getByRole("button", { name: label })).toBeInTheDocument();
    }
    expect(spy).not.toHaveBeenCalled(); // nothing is sent until Send
    await user.click(screen.getByRole("button", { name: FEEDBACK.observed.wet }));
    await user.type(screen.getByRole("textbox"), "  puddles at the baseline ");
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(await screen.findByText(FEEDBACK.thanks)).toBeInTheDocument();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(sentBody(spy).body).toMatchObject({
      zip: "60441",
      answer: "no",
      observed: "wet",
      comment: "puddles at the baseline",
    });
  });

  it("Send without a chip or comment posts just the 'no'", async () => {
    const spy = mockFetch();
    renderControl();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "No" }));
    await user.click(screen.getByRole("button", { name: "Send" }));
    await screen.findByText(FEEDBACK.thanks);
    const { body } = sentBody(spy);
    expect(body.answer).toBe("no");
    expect(body).not.toHaveProperty("observed");
    expect(body).not.toHaveProperty("comment");
  });

  it("a failed post shows an error and keeps the controls", async () => {
    mockFetch(500);
    renderControl();
    await userEvent.setup().click(screen.getByRole("button", { name: "Yes" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(FEEDBACK.error);
    expect(screen.getByRole("button", { name: "Yes" })).toBeEnabled();
    expect(screen.queryByText(FEEDBACK.thanks)).not.toBeInTheDocument();
  });

  it("renders only the thanks text when feedback was already sent", () => {
    render(
      <ThemeProvider theme={theme()}>
        <FeedbackControl result={makeResult()} sent onSent={() => {}} />
      </ThemeProvider>
    );
    expect(screen.getByText(FEEDBACK.thanks)).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
