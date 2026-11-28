import { ThemeProvider } from "@mui/material/styles";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Landing from "./Landing";
import { theme } from "../theme/theme";

// Smoke test: renders the full section tree so any bad theme-token access or
// section runtime error surfaces here (the build only type-checks, it doesn't render).
describe("Landing", () => {
  it("renders all key sections without runtime errors", () => {
    render(
      <ThemeProvider theme={theme()}>
        <Landing />
      </ThemeProvider>
    );
    expect(screen.getByText(/Plan around it/i)).toBeInTheDocument();
    expect(screen.getByText(/Three steps to better field coordination/i)).toBeInTheDocument();
    expect(screen.getByText(/What's in the app/i)).toBeInTheDocument();
    expect(screen.getByText(/Get on the waitlist/i)).toBeInTheDocument();
    expect(screen.getAllByPlaceholderText(/you@company/i)).toHaveLength(2);
  });
});
