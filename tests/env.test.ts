import { describe, expect, it } from "vitest";
import { parseEnv } from "@/lib/env";

const full = {
  GOOGLE_SHEET_ID: "sheet123",
  GOOGLE_SA_EMAIL: "sa@proj.iam.gserviceaccount.com",
  GOOGLE_SA_PRIVATE_KEY: "-----BEGIN PRIVATE KEY-----\\nabc\\n-----END PRIVATE KEY-----\\n",
  AUTH_SECRET: "secret",
  AUTH_GOOGLE_ID: "gid",
  AUTH_GOOGLE_SECRET: "gsecret",
  VAPID_PUBLIC_KEY: "pub",
  VAPID_PRIVATE_KEY: "priv",
  VAPID_SUBJECT: "mailto:it@samorzad.ue.wroc.pl",
};

describe("parseEnv", () => {
  it("returns parsed object for a complete environment", () => {
    const env = parseEnv(full);
    expect(env.GOOGLE_SHEET_ID).toBe("sheet123");
    expect(env.AUTH_GOOGLE_ID).toBe("gid");
  });

  it("throws naming the missing GOOGLE_SHEET_ID", () => {
    const { GOOGLE_SHEET_ID: _omit, ...rest } = full;
    expect(() => parseEnv(rest)).toThrow(/GOOGLE_SHEET_ID/);
  });

  it("converts literal \n in the private key into newlines", () => {
    const env = parseEnv(full);
    expect(env.GOOGLE_SA_PRIVATE_KEY).toBe(
      "-----BEGIN PRIVATE KEY-----\nabc\n-----END PRIVATE KEY-----\n",
    );
  });

  it("defaults ALLOWED_DOMAIN to samorzad.ue.wroc.pl", () => {
    expect(parseEnv(full).ALLOWED_DOMAIN).toBe("samorzad.ue.wroc.pl");
  });
});
