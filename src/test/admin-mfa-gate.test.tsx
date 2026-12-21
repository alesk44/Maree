import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  getSession: vi.fn(),
  rpc: vi.fn(),
  from: vi.fn(),
  navigate: vi.fn(),
  onAuthStateChange: vi.fn(),
  getAuthenticatorAssuranceLevel: vi.fn(),
  listFactors: vi.fn(),
  enroll: vi.fn(),
  challenge: vi.fn(),
  verify: vi.fn(),
}));

vi.mock("@/lib/supabase", () => ({
  supabase: {
    auth: {
      getUser: mocks.getUser,
      getSession: mocks.getSession,
      onAuthStateChange: mocks.onAuthStateChange,
      mfa: {
        getAuthenticatorAssuranceLevel: mocks.getAuthenticatorAssuranceLevel,
        listFactors: mocks.listFactors,
        enroll: mocks.enroll,
        challenge: mocks.challenge,
        verify: mocks.verify,
      },
    },
    rpc: mocks.rpc,
    from: mocks.from,
  },
}));
vi.mock("@/lib/i18n", () => ({ useLanguage: () => ({ t: (key: string) => key }) }));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => options,
  Link: ({ children, to, onClick }: { children: string; to: string; onClick?: () => void }) => <a href={to} onClick={onClick}>{children}</a>,
  useNavigate: () => mocks.navigate,
}));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

import { AdminMfaGate } from "@/components/admin-mfa-gate";
import { AuthPage, safeAuthReturnPath } from "@/routes/connexion";

describe("AdminMfaGate", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getUser.mockResolvedValue({ data: { user: { id: "admin-user" } }, error: null });
    mocks.getSession.mockResolvedValue({ data: { session: null } });
    mocks.rpc.mockResolvedValue({ data: true, error: null });
    mocks.from.mockImplementation(() => {
      const query = {
        select: vi.fn(() => query),
        eq: vi.fn(() => query),
        maybeSingle: vi.fn().mockResolvedValue({ data: { role: "admin" }, error: null }),
      };
      return query;
    });
    mocks.rpc.mockImplementation((name: string) => name === "get_my_business_profile"
      ? { maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }) }
      : Promise.resolve({ data: true, error: null }));
    mocks.navigate.mockResolvedValue(undefined);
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
    mocks.enroll.mockResolvedValue({
      data: { id: "enrolled-factor", totp: { qr_code: "<svg>qr</svg>", secret: "manual-setup-secret" } },
      error: null,
    });
    window.sessionStorage.clear();
    window.localStorage.clear();
    window.history.replaceState({}, "", "/");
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

  it("enrolls an owner with no verified TOTP and reveals children only after a fresh AAL2 read", async () => {
    mocks.getAuthenticatorAssuranceLevel
      .mockResolvedValueOnce({ data: { currentLevel: "aal1" }, error: null })
      .mockResolvedValueOnce({ data: { currentLevel: "aal2" }, error: null });
    mocks.listFactors.mockResolvedValueOnce({ data: { totp: [], all: [] }, error: null });

    render(<AdminMfaGate><p>private admin content</p></AdminMfaGate>);

    await waitFor(() => expect(screen.getByRole("heading", { name: "Sécurisez l’accès administrateur" })).toBeInTheDocument());
    expect(screen.queryByText("private admin content")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Configurer l’authentification à deux facteurs" }));

    await waitFor(() => expect(screen.getByRole("heading", { name: "Activez l’authentification à deux facteurs" })).toBeInTheDocument());
    expect(screen.queryByText("private admin content")).not.toBeInTheDocument();
    expect(screen.getByText("manual-setup-secret")).toBeInTheDocument();
    expect(window.location.href).not.toContain("manual-setup-secret");
    expect(window.sessionStorage.length).toBe(0);
    expect(window.localStorage.length).toBe(0);

    fireEvent.change(screen.getByLabelText("Code d’authentification"), { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: "Vérifier le code" }));

    await waitFor(() => expect(screen.getByText("private admin content")).toBeInTheDocument());
    expect(screen.queryByText("manual-setup-secret")).not.toBeInTheDocument();
    expect(mocks.challenge).toHaveBeenCalledWith({ factorId: "enrolled-factor" });
    expect(mocks.verify).toHaveBeenCalledWith({ factorId: "enrolled-factor", challengeId: "challenge-1", code: "123456" });
  });

  it("lets the owner choose a second verified TOTP factor", async () => {
    mocks.getAuthenticatorAssuranceLevel
      .mockResolvedValueOnce({ data: { currentLevel: "aal1" }, error: null })
      .mockResolvedValueOnce({ data: { currentLevel: "aal2" }, error: null });
    mocks.listFactors.mockResolvedValueOnce({
      data: {
        totp: [
          { id: "first-factor", friendly_name: "Old phone", status: "verified" },
          { id: "second-factor", friendly_name: "Current phone", status: "verified" },
        ],
        all: [],
      },
      error: null,
    });

    render(<AdminMfaGate><p>private admin content</p></AdminMfaGate>);

    await waitFor(() => expect(screen.getByLabelText("Choisir l’application d’authentification")).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText("Choisir l’application d’authentification"), { target: { value: "second-factor" } });
    fireEvent.change(screen.getByLabelText("Code d’authentification"), { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: "Vérifier le code" }));

    await waitFor(() => expect(screen.getByText("private admin content")).toBeInTheDocument());
    expect(mocks.challenge).toHaveBeenCalledWith({ factorId: "second-factor" });
  });

  it("keeps children hidden when is_current_user_admin returns false", async () => {
    mocks.rpc.mockResolvedValueOnce({ data: false, error: null });
    render(<AdminMfaGate><p>private admin content</p></AdminMfaGate>);

    await waitFor(() => expect(screen.getByRole("heading", { name: "Accès réservé à l’équipe d’administration." })).toBeInTheDocument());
    expect(screen.queryByText("private admin content")).not.toBeInTheDocument();
    expect(mocks.getAuthenticatorAssuranceLevel).not.toHaveBeenCalled();
    expect(mocks.listFactors).not.toHaveBeenCalled();
  });

  it("shows retry instead of treating an admin RPC failure as a non-admin", async () => {
    mocks.rpc.mockResolvedValueOnce({ data: null, error: new Error("private RPC details") });
    render(<AdminMfaGate><p>private admin content</p></AdminMfaGate>);

    await waitFor(() => expect(screen.getByRole("heading", { name: "Impossible de vérifier l’accès" })).toBeInTheDocument());
    expect(screen.getByRole("alert")).toHaveTextContent("Impossible de vérifier l’accès administrateur. Réessayez.");
    expect(screen.queryByText("Accès réservé à l’équipe d’administration.")).not.toBeInTheDocument();
    expect(screen.queryByText("private RPC details")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Réessayer" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Vérifiez votre identité" })).toBeInTheDocument());
  });

  it("defers Supabase profile requests until after the auth callback returns", async () => {
    render(<AuthPage />);
    await waitFor(() => expect(mocks.onAuthStateChange).toHaveBeenCalled());
    const authCallback = mocks.onAuthStateChange.mock.calls[0]?.[0] as (
      event: "SIGNED_IN",
      session: { user: { id: string; email: string } },
    ) => void;

    act(() => authCallback("SIGNED_IN", { user: { id: "admin-user", email: "admin@example.test" } }));
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();

    await waitFor(() => {
      expect(mocks.from).toHaveBeenCalledTimes(1);
      expect(mocks.rpc).toHaveBeenCalledWith("get_my_business_profile");
    });
  });

  it("ignores profile responses from an earlier signed-in account", async () => {
    let resolveOldProfile!: (result: {
      data: { display_name: string; phone: null; business_address: null; business_postcode: null; business_city: null; business_email: null };
      error: null;
    }) => void;
    const oldProfilePromise = new Promise<{
      data: { display_name: string; phone: null; business_address: null; business_postcode: null; business_city: null; business_email: null };
      error: null;
    }>((resolve) => { resolveOldProfile = resolve; });
    mocks.rpc.mockImplementation((name: string) => name === "get_my_business_profile"
      ? { maybeSingle: vi.fn().mockResolvedValue({ data: { display_name: "New restaurant", phone: null, business_address: null, business_postcode: null, business_city: null, business_email: null }, error: null }) }
      : Promise.resolve({ data: true, error: null }));
    mocks.rpc.mockImplementationOnce((name: string) => name === "get_my_business_profile"
      ? { maybeSingle: vi.fn(() => oldProfilePromise) }
      : Promise.resolve({ data: true, error: null }));

    render(<AuthPage />);
    await waitFor(() => expect(mocks.onAuthStateChange).toHaveBeenCalled());
    const authCallback = mocks.onAuthStateChange.mock.calls[0]?.[0] as (
      event: "SIGNED_IN",
      session: { user: { id: string; email: string } },
    ) => void;

    act(() => authCallback("SIGNED_IN", { user: { id: "old-user", email: "old@example.test" } }));
    await waitFor(() => expect(mocks.rpc).toHaveBeenCalledWith("get_my_business_profile"));
    act(() => authCallback("SIGNED_IN", { user: { id: "new-user", email: "new@example.test" } }));
    await waitFor(() => expect(screen.getByLabelText("Nom du restaurant / établissement")).toHaveValue("New restaurant"));

    await act(async () => {
      resolveOldProfile({ data: { display_name: "Old restaurant", phone: null, business_address: null, business_postcode: null, business_city: null, business_email: null }, error: null });
      await oldProfilePromise;
    });
    expect(screen.getByLabelText("Nom du restaurant / établissement")).toHaveValue("New restaurant");
  });

  it("explains network failures without details and allows retry after a rejected TOTP verification", async () => {
    mocks.verify.mockRejectedValueOnce(new TypeError("private fetch detail"));
    render(<AdminMfaGate><p>private admin content</p></AdminMfaGate>);

    await waitFor(() => expect(screen.getByRole("heading", { name: "Vérifiez votre identité" })).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText("Code d’authentification"), { target: { value: "123456" } });
    const verifyButton = screen.getByRole("button", { name: "Vérifier le code" });
    fireEvent.click(verifyButton);

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Impossible de contacter le service. Réessayez."));
    expect(screen.queryByText("private admin content")).not.toBeInTheDocument();
    expect(verifyButton).not.toBeDisabled();
    expect(mocks.verify).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("private fetch detail")).not.toBeInTheDocument();

    fireEvent.click(verifyButton);
    await waitFor(() => expect(mocks.verify).toHaveBeenCalledTimes(2));
    expect(screen.queryByText("private admin content")).not.toBeInTheDocument();
    expect(verifyButton).not.toBeDisabled();
  });

  it("keeps invalid-code errors distinct from network failures", async () => {
    mocks.verify.mockResolvedValueOnce({ data: null, error: { name: "AuthApiError", status: 403 } });
    render(<AdminMfaGate><p>private admin content</p></AdminMfaGate>);

    await waitFor(() => expect(screen.getByRole("heading", { name: "Vérifiez votre identité" })).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText("Code d’authentification"), { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: "Vérifier le code" }));

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Le code MFA est invalide ou expiré. Réessayez."));
    expect(screen.queryByText("private admin content")).not.toBeInTheDocument();
  });

  it("stores the fixed internal admin path only when login starts from /admin", async () => {
    mocks.getUser.mockResolvedValueOnce({ data: { user: null }, error: null });
    window.history.replaceState({}, "", "/admin");
    render(<AdminMfaGate><p>private admin content</p></AdminMfaGate>);

    await waitFor(() => expect(screen.getByRole("heading", { name: "Connexion administrateur requise" })).toBeInTheDocument());
    fireEvent.click(screen.getByRole("link", { name: "Connexion" }));

    expect(window.sessionStorage.getItem("maree.auth.returnTo")).toBe("/admin");
  });

  it("restores /admin when the OAuth callback returns with a session", async () => {
    window.sessionStorage.setItem("maree.auth.returnTo", "/admin");
    mocks.getSession.mockResolvedValueOnce({ data: { session: { user: { id: "admin-user", email: "admin@example.test" } } } });

    render(<AuthPage />);

    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith({ to: "/admin", replace: true }));
    expect(window.sessionStorage.getItem("maree.auth.returnTo")).toBeNull();
  });

  it("rejects external and modified auth return paths", async () => {
    expect(safeAuthReturnPath("https://attacker.invalid")).toBeNull();
    expect(safeAuthReturnPath("//attacker.invalid/admin")).toBeNull();
    expect(safeAuthReturnPath("/admin?next=https://attacker.invalid")).toBeNull();

    window.sessionStorage.setItem("maree.auth.returnTo", "https://attacker.invalid");
    mocks.getSession.mockResolvedValueOnce({ data: { session: { user: { id: "admin-user", email: "admin@example.test" } } } });
    render(<AuthPage />);

    await waitFor(() => expect(window.sessionStorage.getItem("maree.auth.returnTo")).toBeNull());
    expect(mocks.navigate).not.toHaveBeenCalled();
  });
});

