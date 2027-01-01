import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const lifecycleMocks = vi.hoisted(() => ({
  bootstrap: vi.fn(),
  shutdown: vi.fn(),
}));

vi.mock("./MysticOSApplicationBootstrap", () => ({
  MysticOSApplicationBootstrap: lifecycleMocks.bootstrap,
  MysticOSApplicationShutdown: lifecycleMocks.shutdown,
}));

vi.mock("../App", () => ({
  default: () => <div>Protected MysticOS application</div>,
}));

vi.mock("../features/zalo-auth/ZaloLoginControl", () => ({
  ZaloLoginControl: (props: {
    onFounderAuthenticated?: () => void;
    onFounderSessionEnding?: () => void;
    onFounderSessionEnded?: () => void;
  }) => (
    <div>
      <button type="button" onClick={props.onFounderAuthenticated}>
        Simulate Founder authentication
      </button>
      <button type="button" onClick={props.onFounderSessionEnding}>
        Begin Founder session end
      </button>
      <button type="button" onClick={props.onFounderSessionEnded}>
        Complete Founder session end
      </button>
    </div>
  ),
}));

import { MysticOSApplicationHost } from "./MysticOSApplicationHost";

describe("MysticOSApplicationHost", () => {
  beforeEach(() => {
    vi.stubEnv("DEV", false);
    lifecycleMocks.bootstrap.mockReset();
    lifecycleMocks.bootstrap.mockResolvedValue(undefined);
    lifecycleMocks.shutdown.mockReset();
    lifecycleMocks.shutdown.mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("renders only the authentication shell before Founder authentication", () => {
    render(<MysticOSApplicationHost />);

    expect(
      screen.getByRole("heading", { name: "Xác thực Founder để tiếp tục" }),
    ).toBeTruthy();
    expect(screen.queryByText("Protected MysticOS application")).toBeNull();
    expect(lifecycleMocks.bootstrap).not.toHaveBeenCalled();
  });

  it("starts protected bootstrap only after the Founder authentication callback", async () => {
    render(<MysticOSApplicationHost />);

    fireEvent.click(
      screen.getByRole("button", { name: "Simulate Founder authentication" }),
    );

    await waitFor(() =>
      expect(lifecycleMocks.bootstrap).toHaveBeenCalledTimes(1),
    );
    expect(
      await screen.findByText("Protected MysticOS application"),
    ).toBeTruthy();
  });

  it("keeps the application locked and shuts down after protected bootstrap fails", async () => {
    lifecycleMocks.bootstrap.mockRejectedValueOnce(
      new Error("Founder bootstrap gate rejected the context"),
    );

    render(<MysticOSApplicationHost />);
    fireEvent.click(
      screen.getByRole("button", { name: "Simulate Founder authentication" }),
    );

    expect(
      await screen.findByText("Founder bootstrap gate rejected the context"),
    ).toBeTruthy();
    expect(lifecycleMocks.shutdown).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Protected MysticOS application")).toBeNull();
  });


  it("hides the protected application as soon as the Founder session starts ending", async () => {
    render(<MysticOSApplicationHost />);

    fireEvent.click(
      screen.getByRole("button", { name: "Simulate Founder authentication" }),
    );
    expect(
      await screen.findByText("Protected MysticOS application"),
    ).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", { name: "Begin Founder session end" }),
    );

    expect(
      await screen.findByRole("heading", { name: "Đang khóa phiên Founder" }),
    ).toBeTruthy();
    expect(lifecycleMocks.shutdown).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Protected MysticOS application")).toBeNull();
  });

  it("does not run bootstrap more than once for repeated authentication callbacks", async () => {
    render(<MysticOSApplicationHost />);

    const authenticate = screen.getByRole("button", {
      name: "Simulate Founder authentication",
    });
    fireEvent.click(authenticate);
    fireEvent.click(authenticate);

    await waitFor(() =>
      expect(lifecycleMocks.bootstrap).toHaveBeenCalledTimes(1),
    );
    expect(
      await screen.findByText("Protected MysticOS application"),
    ).toBeTruthy();
  });
});
