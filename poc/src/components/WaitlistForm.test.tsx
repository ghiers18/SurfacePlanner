import emailjs from "@emailjs/browser";
import { ThemeProvider } from "@mui/material/styles";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import WaitlistForm from "./WaitlistForm";
import { theme } from "../theme/theme";

vi.mock("@emailjs/browser", () => ({
  default: { send: vi.fn(() => Promise.resolve({ status: 200, text: "OK" })) },
}));

const renderForm = (submitted = false, onSubmitted = vi.fn()) =>
  render(
    <ThemeProvider theme={theme()}>
      <WaitlistForm submitted={submitted} onSubmitted={onSubmitted} />
    </ThemeProvider>
  );

describe("WaitlistForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("disables submit until a valid email is entered", () => {
    renderForm();
    const button = screen.getByRole("button");
    expect(button).toBeDisabled();
    fireEvent.change(screen.getByPlaceholderText(/you@/i), { target: { value: "a@b.com" } });
    expect(button).not.toBeDisabled();
  });

  it("sends via EmailJS with a subject and calls onSubmitted once on a valid submit", async () => {
    const onSubmitted = vi.fn();
    const { container } = renderForm(false, onSubmitted);
    fireEvent.change(screen.getByPlaceholderText(/you@/i), { target: { value: "a@b.com" } });
    fireEvent.submit(container.querySelector("form")!);

    await waitFor(() => expect(onSubmitted).toHaveBeenCalledTimes(1));
    expect(emailjs.send).toHaveBeenCalledTimes(1);
    const templateParams = vi.mocked(emailjs.send).mock.calls[0][2] as Record<string, unknown>;
    expect(templateParams.email).toBe("a@b.com");
    expect(typeof templateParams.subject).toBe("string");
  });

  it("shows the confirmation state when submitted", () => {
    renderForm(true);
    expect(screen.getByText(/on the list/i)).toBeInTheDocument();
  });
});
