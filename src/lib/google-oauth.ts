export const createGoogleOAuthRequest = (redirectTo: string) => ({
  provider: "google" as const,
  options: {
    redirectTo,
    queryParams: { prompt: "select_account" },
  },
});
