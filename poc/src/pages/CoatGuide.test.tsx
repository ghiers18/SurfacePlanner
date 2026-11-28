import { ThemeProvider } from "@mui/material/styles";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import CoatGuide from "./CoatGuide";
import { theme } from "../theme/theme";

describe("CoatGuide page", () => {
  it("renders the H1 and a CTA to the tool", () => {
    render(
      <ThemeProvider theme={theme()}>
        <CoatGuide />
      </ThemeProvider>
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "How long after rain can you coat a tennis court?" })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Check my ZIP" })).toHaveAttribute(
      "href",
      "/can-i-coat-my-court-today"
    );
  });
});
