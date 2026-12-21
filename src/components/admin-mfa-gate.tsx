import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useLanguage } from "@/lib/i18n";
import { supabase } from "@/lib/supabase";

type GateState = "checking" | "signed-out" | "not-admin" | "enrollment-needed" | "enrollment-pending" | "challenge" | "ready" | "error";
type VerifiedTotpFactor = { id: string; friendly_name?: string };
const ADMIN_RETURN_STORAGE_KEY = "maree.auth.returnTo";

const isNetworkOrServiceFailure = (error: unknown) => {
  if (error instanceof TypeError) return true;
  if (typeof error !== "object" || error === null) return false;
  const name = "name" in error ? error.name : undefined;
  const status = "status" in error ? error.status : undefined;
  return name === "AuthRetryableFetchError" || name === "FetchError" ||
    (typeof status === "number" && (status === 408 || status === 429 || status >= 500));
};

export function AdminMfaGate({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  const [state, setState] = useState<GateState>("checking");
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [verifiedFactors, setVerifiedFactors] = useState<VerifiedTotpFactor[]>([]);
  const [unverifiedFactorIds, setUnverifiedFactorIds] = useState<string[]>([]);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [setupSecret, setSetupSecret] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const generation = useRef(0);
  const mounted = useRef(false);
  const currentUserId = useRef<string | null>(null);

  const inspectAccess = useCallback(async () => {
    const requestGeneration = ++generation.current;
    const isCurrent = () => mounted.current && requestGeneration === generation.current;
    setState("checking");
    setErrorKey(null);
    setFactorId(null);
    setVerifiedFactors([]);
    setQrCode(null);
    setSetupSecret(null);
    setBusy(false);
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (!isCurrent()) return;
      if (userError || !user) {
        currentUserId.current = null;
        setState(userError ? "error" : "signed-out");
        if (userError) setErrorKey("Impossible de vérifier la session. Réessayez.");
        return;
      }
      currentUserId.current = user.id;

      const { data: adminAccess, error: adminError } = await supabase.rpc("is_current_user_admin");
      if (!isCurrent()) return;
      if (adminError) {
        setState("error");
        setErrorKey("Impossible de vérifier l’accès administrateur. Réessayez.");
        return;
      }
      if (adminAccess !== true) {
        setState("not-admin");
        return;
      }

      const { data: assurance, error: assuranceError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (!isCurrent()) return;
      if (assuranceError) {
        setState("error");
        setErrorKey("Impossible de vérifier le second facteur. Réessayez.");
        return;
      }
      if (assurance.currentLevel === "aal2") {
        setState("ready");
        setErrorKey(null);
        return;
      }

      const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors();
      if (!isCurrent()) return;
      if (factorsError) {
        setState("error");
        setErrorKey("Impossible de charger les facteurs d’authentification. Réessayez.");
        return;
      }

      const verifiedTotp = (factors.totp ?? []).find((factor) => factor.status === "verified");
      if (verifiedTotp) {
        setVerifiedFactors((factors.totp ?? []).filter((factor) => factor.status === "verified"));
        setFactorId(verifiedTotp.id);
        setState("challenge");
        return;
      }

      setVerifiedFactors([]);
      const unverifiedTotp = factors.all.filter((factor) => factor.factor_type === "totp" && factor.status === "unverified");
      setUnverifiedFactorIds(unverifiedTotp.map((factor) => factor.id));
      setState("enrollment-needed");
    } catch {
      if (!isCurrent()) return;
      setState("error");
      setErrorKey("Impossible de vérifier l’accès administrateur. Réessayez.");
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    void inspectAccess();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      generation.current += 1;
      currentUserId.current = session?.user.id ?? null;
      setState("checking");
      setBusy(false);
      setFactorId(null);
      setVerifiedFactors([]);
      setQrCode(null);
      setSetupSecret(null);
      setUnverifiedFactorIds([]);
      setCode("");
      // Supabase auth callbacks run under an internal lock. Defer follow-up
      // Auth and RPC requests until that callback has returned.
      window.setTimeout(() => {
        if (mounted.current) void inspectAccess();
      }, 0);
    });
    return () => {
      mounted.current = false;
      generation.current += 1;
      currentUserId.current = null;
      listener.subscription.unsubscribe();
    };
  }, [inspectAccess]);

  const beginEnrollment = async () => {
    if (busy) return;
    const requestGeneration = generation.current;
    const requestUserId = currentUserId.current;
    if (!requestUserId) {
      void inspectAccess();
      return;
    }
    const isCurrent = () => mounted.current && requestGeneration === generation.current && currentUserId.current === requestUserId;
    setBusy(true);
    setErrorKey(null);
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (!isCurrent()) return;
      if (userError || !user || user.id !== requestUserId) {
        currentUserId.current = user?.id ?? null;
        void inspectAccess();
        return;
      }
      // An abandoned, unverified TOTP factor cannot authenticate. Remove it
      // before restarting setup so retries do not accumulate unusable factors.
      for (const pendingFactorId of unverifiedFactorIds) {
        const { error: removeError } = await supabase.auth.mfa.unenroll({ factorId: pendingFactorId });
        if (!isCurrent()) return;
        if (removeError) throw removeError;
      }
      const { data, error: enrollError } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "Marée Jersey admin",
      });
      if (!isCurrent()) return;
      if (enrollError || !data?.totp?.qr_code) throw enrollError ?? new Error("TOTP setup unavailable");
      setFactorId(data.id);
      setQrCode(data.totp.qr_code);
      setSetupSecret(data.totp.secret ?? null);
      setUnverifiedFactorIds([]);
      setCode("");
      setState("enrollment-pending");
    } catch {
      if (isCurrent()) setErrorKey("Impossible de démarrer la configuration MFA. Réessayez.");
    } finally {
      if (isCurrent()) setBusy(false);
    }
  };

  const verifyCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!factorId || busy) return;
    const requestGeneration = generation.current;
    const requestUserId = currentUserId.current;
    if (!requestUserId) {
      void inspectAccess();
      return;
    }
    const isCurrent = () => mounted.current && requestGeneration === generation.current && currentUserId.current === requestUserId;
    const normalizedCode = code.replace(/\s/g, "");
    if (!/^\d{6}$/.test(normalizedCode)) {
      setErrorKey("Entrez le code à six chiffres de votre application d’authentification.");
      return;
    }

    setBusy(true);
    setErrorKey(null);
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (!isCurrent()) return;
      if (userError || !user || user.id !== requestUserId) {
        currentUserId.current = user?.id ?? null;
        void inspectAccess();
        return;
      }
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId });
      if (!isCurrent()) return;
      if (challengeError) throw challengeError;
      if (!challenge) {
        setErrorKey("Impossible de contacter le service. Réessayez.");
        return;
      }
      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId,
        challengeId: challenge.id,
        code: normalizedCode,
      });
      if (!isCurrent()) return;
      if (verifyError) throw verifyError;
      setCode("");
      setSetupSecret(null);
      await inspectAccess();
    } catch (error) {
      if (isCurrent()) {
        setErrorKey(isNetworkOrServiceFailure(error)
          ? "Impossible de contacter le service. Réessayez."
          : "Le code MFA est invalide ou expiré. Réessayez.");
      }
    } finally {
      if (isCurrent()) setBusy(false);
    }
  };

  if (state === "ready") return <>{children}</>;

  return (
    <main className="mx-auto grid max-w-xl gap-5 px-4 py-12">
      <section className="card grid gap-4 p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">{t("Marée Jersey · Accès administrateur")}</p>
        {state === "checking" ? (
          <p role="status" className="text-sm text-muted-foreground">{t("Vérification de l’accès administrateur…")}</p>
        ) : state === "signed-out" ? (
          <>
            <h1 className="font-display text-2xl font-semibold">{t("Connexion administrateur requise")}</h1>
            <p className="text-sm text-muted-foreground">{t("Connectez-vous avec le compte administrateur, puis rouvrez le lien de confirmation e-mail si vous en utilisez un.")}</p>
            <Link
              className="btn btn-accent w-fit"
              to="/connexion"
              onClick={() => {
                if (window.location.pathname !== "/admin") return;
                try {
                  window.sessionStorage.setItem(ADMIN_RETURN_STORAGE_KEY, "/admin");
                } catch {
                  // Login remains available if browser storage is disabled.
                }
              }}
            >{t("Connexion")}</Link>
          </>
        ) : state === "not-admin" ? (
          <>
            <h1 className="font-display text-2xl font-semibold">{t("Accès réservé à l’équipe d’administration.")}</h1>
            <Link className="btn w-fit" to="/">{t("Retour à l’accueil")}</Link>
          </>
        ) : state === "enrollment-needed" ? (
          <>
            <h1 className="font-display text-2xl font-semibold">{t("Sécurisez l’accès administrateur")}</h1>
            <p className="text-sm text-muted-foreground">{t("Configurez une application d’authentification avant d’accéder aux fonctions d’administration.")}</p>
            <button type="button" className="btn btn-accent w-fit" disabled={busy} onClick={() => void beginEnrollment()}>
              {busy ? t("Traitement…") : t("Configurer l’authentification à deux facteurs")}
            </button>
          </>
        ) : state === "enrollment-pending" || state === "challenge" ? (
          <>
            <h1 className="font-display text-2xl font-semibold">{t(state === "enrollment-pending" ? "Activez l’authentification à deux facteurs" : "Vérifiez votre identité")}</h1>
            {state === "enrollment-pending" && qrCode && (
              <>
                <p className="text-sm text-muted-foreground">{t("Scannez ce QR code avec votre application d’authentification, puis entrez le code à six chiffres.")}</p>
                <img className="mx-auto max-w-56 rounded-lg bg-white p-2" src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrCode)}`} alt={t("QR code de configuration MFA")}/>
                {setupSecret && <p className="grid gap-1 text-sm text-muted-foreground">{t("Clé de configuration manuelle")}<code className="break-all rounded bg-secondary p-2 text-foreground">{setupSecret}</code></p>}
              </>
            )}
            {state === "challenge" && <p className="text-sm text-muted-foreground">{t("Entrez le code à six chiffres de votre application d’authentification.")}</p>}
            {state === "challenge" && verifiedFactors.length > 1 && (
              <label className="grid gap-1 text-sm font-medium">
                {t("Choisir l’application d’authentification")}
                <select className="field" value={factorId ?? ""} onChange={(event) => setFactorId(event.target.value)}>
                  {verifiedFactors.map((factor, index) => (
                    <option key={factor.id} value={factor.id}>
                      {factor.friendly_name || `${t("Application d’authentification")} ${index + 1}`}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <form className="grid gap-3" onSubmit={(event) => void verifyCode(event)}>
              <label className="grid gap-1 text-sm font-medium">
                {t("Code d’authentification")}
                <input className="field" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,8}" maxLength={8} value={code} onChange={(event) => setCode(event.target.value)} required/>
              </label>
              <button type="submit" className="btn btn-accent w-fit" disabled={busy || !factorId}>
                {busy ? t("Traitement…") : t("Vérifier le code")}
              </button>
            </form>
          </>
        ) : (
          <>
            <h1 className="font-display text-2xl font-semibold">{t("Impossible de vérifier l’accès")}</h1>
            <p role="alert" className="text-sm text-destructive">{errorKey ? t(errorKey) : t("Réessayez dans un instant.")}</p>
            <button type="button" className="btn btn-accent w-fit" onClick={() => void inspectAccess()}>{t("Réessayer")}</button>
          </>
        )}
        {errorKey && state !== "error" && <p role="alert" className="text-sm text-destructive">{t(errorKey)}</p>}
      </section>
    </main>
  );
}

