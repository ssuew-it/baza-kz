import { describe, expect, it } from "vitest";
import { driveFileId } from "@/lib/drive";

describe("driveFileId", () => {
  it("reads /file/d/<id>/ links", () => {
    expect(driveFileId("https://drive.google.com/file/d/1AbC_d-9/view?usp=sharing")).toBe("1AbC_d-9");
  });
  it("reads open?id= links", () => {
    expect(driveFileId("https://drive.google.com/open?id=1AbC_d-9")).toBe("1AbC_d-9");
  });
  it("reads uc?id= links", () => {
    expect(driveFileId("https://drive.google.com/uc?export=view&id=1AbC_d-9")).toBe("1AbC_d-9");
  });
  it("returns null for non-Drive URLs", () => {
    expect(driveFileId("https://example.com/logo.png")).toBeNull();
    expect(driveFileId("")).toBeNull();
  });
  it("ignores Drive folder links", () => {
    expect(driveFileId("https://drive.google.com/drive/folders/1AbC_d-9")).toBeNull();
  });
});
