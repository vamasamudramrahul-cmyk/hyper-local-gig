import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SimulationProvider } from "@/lib/simulation/store";
import { DemoEntry } from "./demo-entry";

function renderDemoEntry() {
  return render(
    <SimulationProvider>
      <DemoEntry />
    </SimulationProvider>
  );
}

describe("DemoEntry simulation", () => {
  it("renders LOHYRA simulation entry", () => {
    renderDemoEntry();

    expect(screen.getByText("Choose a demo journey")).toBeInTheDocument();
    expect(screen.getByLabelText("Select fictional persona")).toBeInTheDocument();
  });

  it("allows switching to hirer personas", () => {
    renderDemoEntry();

    fireEvent.click(screen.getByRole("button", { name: /hirer/i }));

    expect(screen.getByText("Choose a hirer persona")).toBeInTheDocument();
  });

  it("offers the simulated admin moderation journey", () => {
    renderDemoEntry();

    fireEvent.click(screen.getByRole("button", { name: /admin/i }));

    expect(screen.getByText("Choose a admin persona")).toBeInTheDocument();
  });
});