import { describe, expect, it, vi } from "vitest";
import { CloseResources } from "./CloseResources.js";

describe("CloseResources", () => {
  it("closes every resource in reverse registration order when a close fails", () => {
    const resources = new CloseResources();
    const first = vi.fn();
    const failing = vi.fn(() => {
      throw new Error("close failed");
    });
    const last = vi.fn();

    resources.add(first);
    resources.add(failing);
    resources.add(last);

    expect(() => resources.close()).toThrow(AggregateError);
    expect(last).toHaveBeenCalledOnce();
    expect(failing).toHaveBeenCalledOnce();
    expect(first).toHaveBeenCalledOnce();
  });

  it("is idempotent and does not retry resources after the first close", () => {
    const resources = new CloseResources();
    const close = vi.fn();
    resources.add(close);

    resources.close();
    resources.close();

    expect(close).toHaveBeenCalledOnce();
  });

  it("rejects registration after closure", () => {
    const resources = new CloseResources();
    resources.close();

    expect(() => resources.add(vi.fn())).toThrow(/already been closed/);
  });
});
