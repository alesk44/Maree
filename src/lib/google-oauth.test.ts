import { describe, expect, it } from "vitest";
import { createGoogleOAuthRequest } from "./google-oauth";

describe("createGoogleOAuthRequest", () => {
  it("asks Google to display the account chooser and preserves the return URL", () => {
    const redirectTo = "https://maree-jersey.alexozo44760.workers.dev/connexion";

    expect(createGoogleOAuthRequest(redirectTo)).toEqual({
      provider: "google",
      options: {
        redirectTo,
        queryParams: { prompt: "select_account" },
      },
    });
  });
});
