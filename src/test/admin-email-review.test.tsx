import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  invoke: vi.fn(),
  navigate: vi.fn(),
  toastError: vi.fn(),
  toastSuccess: vi.fn(),
}));

vi.mock("@/lib/supabase", () => ({ supabase: { functions: { invoke: mocks.invoke } } }));
vi.mock("@/lib/i18n", () => ({ useLanguage: () => ({ t: (key: string) => key }) }));
vi.mock("@/components/admin-mfa-gate", () => ({ AdminMfaGate: ({ children }: { children: unknown }) => children }));
vi.mock("sonner", () => ({ toast: { error: mocks.toastError, success: mocks.toastSuccess } }));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => options,
  Link: ({ children, to }: { children: string; to: string }) => <a href={to}>{children}</a>,
  useNavigate: () => mocks.navigate,
}));

import { EmailReviewContent } from "@/routes/admin_.email-review";

const token = "a".repeat(64);

describe("admin email review confirmation", () => {
  beforeEach(() => {
    mocks.invoke.mockReset();
    mocks.navigate.mockReset();
    mocks.toastError.mockReset();
    mocks.toastSuccess.mockReset();
    mocks.navigate.mockImplementation(async ({ search }: { search: { token: string; action: string } }) => {
      const params = new URLSearchParams(search);
      window.history.replaceState(window.history.state, "", `${window.location.pathname}?${params.toString()}`);
    });
    window.history.replaceState({}, "", `/admin_/email-review?token=${token}&action=approved`);
  });

  it("shows a stable retry error and re-enables the action after a network rejection", async () => {
    mocks.invoke.mockRejectedValueOnce(new Error("transport detail must not be shown"));
    render(<EmailReviewContent token={token} action="approved" />);

    const button = screen.getByRole("button", { name: "Confirmer l’approbation" });
    fireEvent.click(button);

    await waitFor(() => expect(mocks.toastError).toHaveBeenCalledWith("Impossible de contacter le service. Réessayez."));
    expect(button).not.toBeDisabled();
    expect(mocks.toastError).not.toHaveBeenCalledWith("transport detail must not be shown");
  });

  it("rejects non-hex tokens even when they have the expected length", () => {
    render(<EmailReviewContent token={"z".repeat(64)} action="approved" />);

    expect(screen.getByRole("alert")).toHaveTextContent("Ce lien est incomplet ou invalide.");
    expect(screen.queryByRole("button", { name: "Confirmer l’approbation" })).not.toBeInTheDocument();
  });

  it("clears the one-time token from history while retaining the confirmation", async () => {
    mocks.invoke.mockResolvedValueOnce({ data: { ok: true }, error: null });
    render(<EmailReviewContent token={token} action="approved" />);

    fireEvent.click(screen.getByRole("button", { name: "Confirmer l’approbation" }));

    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Le compte a été approuvé"));
    expect(mocks.navigate).toHaveBeenCalledWith({ search: { token: "", action: "" }, replace: true });
    expect(new URLSearchParams(window.location.search).get("token")).toBe("");
  });

  it("removes the token with the fallback when router navigation rejects", async () => {
    mocks.invoke.mockResolvedValueOnce({ data: { ok: true }, error: null });
    mocks.navigate.mockRejectedValueOnce(new Error("navigation failure details"));
    render(<EmailReviewContent token={token} action="approved" />);

    fireEvent.click(screen.getByRole("button", { name: "Confirmer l’approbation" }));

    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Le compte a été approuvé"));
    expect(window.location.search).toBe("");
    expect(window.location.pathname).toBe("/admin_/email-review");
    expect(mocks.toastError).not.toHaveBeenCalled();
  });
});
