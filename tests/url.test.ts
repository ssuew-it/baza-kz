import { describe, expect, it } from "vitest";
import { safeUrl } from "@/lib/url";

describe("safeUrl", () => {
  it("keeps http(s) links", () => {
    expect(safeUrl("https://orlen.pl/sponsoring")).toBe("https://orlen.pl/sponsoring");
  });
  it("adds https:// to bare domains typed by hand", () => {
    expect(safeUrl("orlen.pl")).toBe("https://orlen.pl/");
  });
  it("drops other schemes", () => {
    expect(safeUrl("javascript:alert(1)")).toBeNull();
    expect(safeUrl("data:text/html,x")).toBeNull();
    expect(safeUrl("")).toBeNull();
  });
});
