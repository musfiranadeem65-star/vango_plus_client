import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Checkbox } from "./Checkbox";

afterEach(cleanup);

describe("Checkbox", () => {
  it("renders with the correct label associated with the checkbox", () => {
    render(<Checkbox label="Email alerts" />);

    const checkbox = screen.getByRole("checkbox", { name: "Email alerts" });

    expect(checkbox).toBeInTheDocument();
    expect(screen.getByLabelText("Email alerts")).toBe(checkbox);
  });

  it("calls onChange and updates its checked state when clicked", () => {
    const onChange = vi.fn();
    render(<Checkbox label="Email alerts" onChange={onChange} />);

    const checkbox = screen.getByRole("checkbox", { name: "Email alerts" });

    fireEvent.click(checkbox);

    expect(onChange).toHaveBeenCalled();
    expect(checkbox).toBeChecked();
  });

  it("cannot be changed by user interaction when disabled", () => {
    render(<Checkbox label="Email alerts" disabled />);

    const checkbox = screen.getByRole("checkbox", { name: "Email alerts" });

    expect(checkbox).toBeDisabled();
  });
});
