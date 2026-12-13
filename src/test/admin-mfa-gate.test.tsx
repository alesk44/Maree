import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  rpc: vi.fn(),
  onAuthStateChange: vi.fn(),
  getAuthenticatorAssuranceLevel: vi.fn(),
  listFactors: vi.fn(),
  challenge: vi.fn(),
  verify: vi.fn(),
}));

vi.mock("@/lib/supabase", () => ({
  supabase: {
    auth: {
      getUser: mocks.getUser,
      onAuthStateChange: mocks.onAuthStateChange,
      mfa: {
        getAuthenticatorAssuranceLevel: mocks.getAuthenticatorAssuranceLevel,
        listFactors: mocks.listFactors,
        challenge: mocks.challenge,
        verify: mocks.verify,
      },
    },
    rpc: mocks.rpc,
  },
}));
vi.mock("@/lib/i18n", () => ({ useLanguage: () => ({ t: (key: string) => key }) }));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { children: string; to: string }) => <a href={to}>{children}</a>,
}));

import { AdminMfaGate } from "@/components/admin-mfa-gate";

describe("AdminMfaGate", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getUser.mockResolvedValue({ data: { user: { id: "admin-user" } }, error: null });
    mocks.rpc.mockResolvedValue({ data: true, error: null });
    mocks.onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } });
    mocks.getAuthenticatorAssuranceLevel.mockResolvedValue({ data: { currentLevel: "aal1" }, error: null });
    mocks.listFactors.mockResolvedValue({
      data: {
        totp: [{ id: "verified-totp-factor", status: "verified" }],
        all: [{ id: "verified-totp-factor", factor_type: "totp", status: "verified" }],
      },
      error: null,
    });
    mocks.challenge.mockResolvedValue({ data: { id: "challenge-1" }, error: null });
    mocks.verify.mockResolvedValue({ data: null, error: null });
  });

  it("keeps admin children hidden at AAL1 and reveals them only after a TOTP challenge reaches AAL2", async () => {
    mocks.getAuthenticatorAssuranceLevel
      .mockResolvedValueOnce({ data: { currentLevel: "aal1" }, error: null })
      .mockResolvedValueOnce({ data: { currentLevel: "aal2" }, error: null });

    render(<AdminMfaGate><p>private admin content</p></AdminMfaGate>);

    await waitFor(() => expect(screen.getByRole("heading", { name: "Vérifiez votre identité" })).toBeInTheDocument());
    expect(screen.queryByText("private admin content")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Code d’authentification"), { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: "Vérifier le code" }));

    await waitFor(() => expect(screen.getByText("private admin content")).toBeInTheDocument());
    expect(mocks.challenge).toHaveBeenCalledWith({ factorId: "verified-totp-factor" });
    expect(mocks.verify).toHaveBeenCalledWith({
      factorId: "verified-totp-factor",
      challengeId: "challenge-1",
      code: "123456",
    });
    expect(mocks.getAuthenticatorAssuranceLevel).toHaveBeenCalledTimes(2);
  });

  it("keeps children hidden when is_current_user_admin returns false", async () => {
    mocks.rpc.mockResolvedValueOnce({ data: false, error: null });
    render(<AdminMfaGate><p>private admin content</p></AdminMfaGate>);

    await waitFor(() => expect(screen.getByRole("heading", { name: "Accès réservé à l’équipe d’administration." })).toBeInTheDocument());
    expect(screen.queryByText("private admin content")).not.toBeInTheDocument();
    expect(mocks.getAuthenticatorAssuranceLevel).not.toHaveBeenCalled();
    expect(mocks.listFactors).not.toHaveBeenCalled();
  });

  it("keeps children hidden and allows retry after a rejected TOTP verification", async () => {
    mocks.verify.mockRejectedValueOnce(new Error("network failure"));
    render(<AdminMfaGate><p>private admin content</p></AdminMfaGate>);

    await waitFor(() => expect(screen.getByRole("heading", { name: "Vérifiez votre identité" })).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText("Code d’authentification"), { target: { value: "123456" } });
    const verifyButton = screen.getByRole("button", { name: "Vérifier le code" });
    fireEvent.click(verifyButton);

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Le code MFA est invalide ou expiré. Réessayez."));
    expect(screen.queryByText("private admin content")).not.toBeInTheDocument();
    expect(verifyButton).not.toBeDisabled();
    expect(mocks.verify).toHaveBeenCalledTimes(1);

    fireEvent.click(verifyButton);
    await waitFor(() => expect(mocks.verify).toHaveBeenCalledTimes(2));
    expect(screen.queryByText("private admin content")).not.toBeInTheDocument();
    expect(verifyButton).not.toBeDisabled();
  });
});
