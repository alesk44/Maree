import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import type { AuthError } from "@supabase/supabase-js";
import { toast } from "sonner";
import { useLanguage } from "@/lib/i18n";
import { supabase } from "@/lib/supabase";
import { createGoogleOAuthRequest } from "@/lib/google-oauth";

type MyBusinessProfile = {
  display_name: string | null;
  phone: string | null;
  business_address: string | null;
  business_postcode: string | null;
  business_city: string | null;
  business_email: string | null;
};

const ADMIN_RETURN_STORAGE_KEY = "maree.auth.returnTo";

export const safeAuthReturnPath = (value: string | null): "/admin" | null =>
  value === "/admin" ? "/admin" : null;

export const consumeAuthReturnPath = (storage: Pick<Storage, "getItem" | "removeItem">): "/admin" | null => {
  try {
    const value = storage.getItem(ADMIN_RETURN_STORAGE_KEY);
    storage.removeItem(ADMIN_RETURN_STORAGE_KEY);
    return safeAuthReturnPath(value);
  } catch {
    return null;
  }
};

export const Route = createFileRoute("/connexion")({
  head: () => ({
    meta: [
      { title: "Connexion — Marée Jersey" },
      { name: "description", content: "Connexion et création de compte Marée Jersey." },
    ],
  }),
  component: AuthPage,
});

export function AuthPage() {
  const { t } = useLanguage();
  const navigate = useNavigate({ from: "/connexion" });
  const tRef = useRef(t);
  const authGeneration = useRef(0);
  useEffect(() => { tRef.current = t; }, [t]);
  // Build redirects from the current app origin for the configured site domain.
  // Supabase Auth must allowlist each deployed origin in its URL configuration.
  const getAuthRedirectUrl = () => `${window.location.origin}/connexion`;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [mode, setMode] = useState<"signin" | "signup" | "reset" | "update">("signin");
  const [busy, setBusy] = useState(false);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [needsEmailConfirmation, setNeedsEmailConfirmation] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [accountRole, setAccountRole] = useState<string | null>(null);
  const [businessProfile, setBusinessProfile] = useState({ phone: "", business_address: "", business_postcode: "", business_city: "", business_email: "" });
  const [profileBusy, setProfileBusy] = useState(false);

  const returnToAdminIfRequested = useCallback(() => {
    try {
      const returnTo = consumeAuthReturnPath(window.sessionStorage);
      if (returnTo) void navigate({ to: returnTo, replace: true });
    } catch {
      // Keep sign-in available when browser storage is disabled.
    }
  }, [navigate]);

  useEffect(() => {
    let active = true;
    const initialGeneration = authGeneration.current;
    const isCurrentInitialRequest = () => active && initialGeneration === authGeneration.current;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!isCurrentInitialRequest()) return;
      const user = data.session?.user;
      setSessionEmail(user?.email ?? null);
      if (user) {
        returnToAdminIfRequested();
        const { data: roleData } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
        if (!isCurrentInitialRequest()) return;
        setAccountRole(roleData?.role ?? null);
        const { data: rawProfile, error: profileError } = await supabase.rpc("get_my_business_profile").maybeSingle();
        if (!isCurrentInitialRequest()) return;
        if (profileError) toast.error(tRef.current("Impossible de charger les coordonnées professionnelles."));
        const profile = rawProfile as MyBusinessProfile | null;
        if (profile) {
          setProfileName(profile.display_name ?? "");
          setBusinessProfile({ phone: profile.phone ?? "", business_address: profile.business_address ?? "", business_postcode: profile.business_postcode ?? "", business_city: profile.business_city ?? "", business_email: profile.business_email ?? user.email ?? "" });
        }
      }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") authGeneration.current += 1;
      const callbackGeneration = authGeneration.current;
      setSessionEmail(session?.user.email ?? null);
      if (event === "SIGNED_OUT") {
        setAccountRole(null);
        setProfileName("");
        setBusinessProfile({ phone: "", business_address: "", business_postcode: "", business_city: "", business_email: "" });
      }
      if (event === "SIGNED_IN" && session?.user) {
        returnToAdminIfRequested();
        const signedInUser = session.user;
        setAccountRole(null);
        setProfileName("");
        setBusinessProfile({ phone: "", business_address: "", business_postcode: "", business_city: "", business_email: "" });
        // Supabase auth callbacks run under an internal lock. Defer follow-up
        // Auth and RPC requests until that callback has returned.
        window.setTimeout(() => {
          if (!active || callbackGeneration !== authGeneration.current) return;
          void supabase.from("profiles").select("role").eq("id", signedInUser.id).maybeSingle()
            .then(({ data }) => {
              if (active && callbackGeneration === authGeneration.current) setAccountRole(data?.role ?? null);
            });
          void supabase.rpc("get_my_business_profile").maybeSingle()
            .then(({ data: rawProfile, error }) => {
              if (!active || callbackGeneration !== authGeneration.current) return;
              if (error) { toast.error(tRef.current("Impossible de charger les coordonnées professionnelles.")); return; }
              const data = rawProfile as MyBusinessProfile | null;
              if (data) {
                setProfileName(data.display_name ?? "");
                setBusinessProfile({ phone: data.phone ?? "", business_address: data.business_address ?? "", business_postcode: data.business_postcode ?? "", business_city: data.business_city ?? "", business_email: data.business_email ?? signedInUser.email ?? "" });
              }
            });
        }, 0);
      }
      if (event === "PASSWORD_RECOVERY") setMode("update");
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [returnToAdminIfRequested]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if ((mode !== "update" && !email.trim()) || (mode !== "reset" && password.length < 8)) {
      toast.error(t("Entrez un e-mail valide et un mot de passe d'au moins 8 caractères."));
      return;
    }
    if (mode === "signup" && !displayName.trim()) {
      toast.error(t("Entrez votre nom ou celui de votre établissement."));
      return;
    }
    setBusy(true);
    setNeedsEmailConfirmation(false);
    try {
      if (mode === "reset") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${getAuthRedirectUrl()}?flow=recovery` });
        if (error) throw error;
        toast.success(t("Si cette adresse correspond à un compte, un e-mail de réinitialisation va être envoyé."));
      } else if (mode === "update") {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        setMode("signin");
        setPassword("");
        toast.success(t("Votre mot de passe a été modifié. Vous pouvez maintenant vous connecter."));
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { display_name: displayName.trim() }, emailRedirectTo: getAuthRedirectUrl() },
        });
        if (error) throw error;
        if (data.session) {
          setSessionEmail(data.user?.email ?? email.trim());
          toast.success(t("Compte créé. Vous êtes connecté."));
        } else {
          setNeedsEmailConfirmation(true);
          toast.success(t("Compte créé. Vérifiez votre e-mail pour confirmer l'adresse."));
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        setSessionEmail(data.user.email ?? email.trim());
        toast.success(t("Connexion réussie."));
      }
    } catch (error) {
      const message = error as AuthError;
      toast.error(t("La connexion a échoué."));
    } finally {
      setBusy(false);
    }
  };

  const signInWithGoogle = async () => {
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth(
        createGoogleOAuthRequest(getAuthRedirectUrl()),
      );
      if (error) throw error;
    } catch (error) {
      const message = error as AuthError;
      toast.error(t("La connexion avec Google a échoué."));
      setBusy(false);
    }
  };

  const saveRestaurantProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast.error(t("Connectez-vous pour enregistrer votre profil.")); return; }
    if (profileName.trim().length < 2) { toast.error(t("Entrez le nom de votre restaurant.")); return; }
    setProfileBusy(true);
    const { error } = await supabase.from("profiles").update({
      display_name: profileName.trim(),
      phone: businessProfile.phone.trim() || null,
      business_address: businessProfile.business_address.trim() || null,
      business_postcode: businessProfile.business_postcode.trim() || null,
      business_city: businessProfile.business_city.trim() || null,
      business_email: businessProfile.business_email.trim() || null,
    }).eq("id", user.id);
    setProfileBusy(false);
    if (error) toast.error(t("Une erreur technique est survenue. Réessayez."));
    else toast.success(t("Profil restaurant enregistré."));
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) toast.error(t("Une erreur technique est survenue. Réessayez."));
    else {
      setSessionEmail(null);
      toast.success(t("Vous êtes déconnecté."));
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <div className="card grid gap-5 p-6 sm:p-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">Marée Jersey</p>
          <h1 className="mt-2 font-display text-3xl font-semibold">{t("Compte sécurisé")}</h1>
          <p className="mt-2 text-muted-foreground">{t("Créez un compte ou connectez-vous pour continuer.")}</p>
        </div>
        {sessionEmail && mode !== "update" ? (
          <div className="grid gap-4">
            <p className="rounded-lg bg-secondary p-4 text-sm">{t("Connecté en tant que")} <strong>{sessionEmail}</strong></p>
            {accountRole === "fisher" ? (
              <div className="grid gap-3 rounded-lg border border-border p-4">
                <p className="text-sm text-muted-foreground">{t("Votre compte pêcheur est validé. Gérez votre bateau, votre licence et vos prises depuis votre espace professionnel.")}</p>
                <Link to="/espace-pecheur" className="btn btn-accent">{t("Ouvrir mon espace pêcheur")}</Link>
              </div>
            ) : (
              <>
            <p className="text-sm text-muted-foreground">{t("Votre compte est créé. Complétez les coordonnées de votre restaurant ci-dessous. Pour devenir pêcheur, envoyez une demande de vérification professionnelle.")}</p>
            <form onSubmit={saveRestaurantProfile} className="grid gap-3 rounded-lg border border-border p-4">
              <h2 className="font-semibold">{t("Profil restaurant")}</h2>
              <label className="grid gap-1 text-sm font-medium">{t("Nom du restaurant / établissement")}<input className="field" value={profileName} onChange={(e) => setProfileName(e.target.value)} minLength={2} maxLength={120} required /></label>
              <label className="grid gap-1 text-sm font-medium">{t("Adresse professionnelle")}<input className="field" autoComplete="street-address" value={businessProfile.business_address} onChange={e=>setBusinessProfile(p=>({...p,business_address:e.target.value}))} maxLength={240} /></label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-sm font-medium">{t("Code postal")}<input className="field" autoComplete="postal-code" value={businessProfile.business_postcode} onChange={e=>setBusinessProfile(p=>({...p,business_postcode:e.target.value}))} maxLength={20} /></label>
                <label className="grid gap-1 text-sm font-medium">{t("Ville")}<input className="field" autoComplete="address-level2" value={businessProfile.business_city} onChange={e=>setBusinessProfile(p=>({...p,business_city:e.target.value}))} maxLength={100} /></label>
              </div>
              <label className="grid gap-1 text-sm font-medium">{t("Téléphone professionnel")}<input className="field" type="tel" autoComplete="tel" value={businessProfile.phone} onChange={e=>setBusinessProfile(p=>({...p,phone:e.target.value}))} maxLength={40} /></label>
              <label className="grid gap-1 text-sm font-medium">{t("E-mail professionnel")}<input className="field" type="email" autoComplete="email" value={businessProfile.business_email} onChange={e=>setBusinessProfile(p=>({...p,business_email:e.target.value}))} maxLength={254} /></label>
                <button className="btn btn-accent" disabled={profileBusy}>{profileBusy ? t("Enregistrement…") : t("Enregistrer mon profil restaurant")}</button>
            </form>
            <Link to="/verification" className="btn border border-accent text-foreground">{t("Demander la vérification comme pêcheur")}</Link>
              </>
            )}
            <Link to="/catalogue" className="btn">{t("Voir la pêche du jour")}</Link>
            <button className="btn" onClick={signOut}>{t("Se déconnecter")}</button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2 rounded-lg bg-secondary p-1">
              <button type="button" className={"rounded-md px-3 py-2 text-sm font-semibold " + (mode === "signin" ? "bg-background shadow" : "")} onClick={() => setMode("signin")}>{t("Connexion")}</button>
              <button type="button" className={"rounded-md px-3 py-2 text-sm font-semibold " + (mode === "signup" ? "bg-background shadow" : "")} onClick={() => setMode("signup")}>{t("Créer un compte")}</button>
              <button type="button" className={"rounded-md px-3 py-2 text-sm font-semibold " + (mode === "reset" ? "bg-background shadow" : "")} onClick={() => setMode("reset")}>{t("Mot de passe oublié")}</button>
            </div>
            {mode !== "reset" && mode !== "update" && (
              <>
                <button type="button" className="btn border border-border bg-background text-foreground" onClick={signInWithGoogle} disabled={busy}>
                  <span aria-hidden="true" className="mr-2 font-bold">G</span>{t("Continuer avec Google")}
                </button>
                <div className="flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" /><span>{t("ou avec votre e-mail")}</span><span className="h-px flex-1 bg-border" /></div>
              </>
            )}
            <form onSubmit={submit} className="grid gap-4">
              {mode === "signup" && <label className="grid gap-1 text-sm font-medium">{t("Nom / établissement")}<input className="field" autoComplete="name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required maxLength={120} /></label>}
              {mode !== "update" && <label className="grid gap-1 text-sm font-medium">{t("E-mail")}<input className="field" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>}
              {mode !== "reset" && <label className="grid gap-1 text-sm font-medium">{t(mode === "update" ? "Nouveau mot de passe" : "Mot de passe")}<input className="field" type="password" autoComplete={mode === "signup" || mode === "update" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required /></label>}
              <button className="btn btn-accent" disabled={busy}>{busy ? t("Patientez…") : mode === "signup" ? t("Créer mon compte") : mode === "reset" ? t("Envoyer le lien de réinitialisation") : mode === "update" ? t("Enregistrer le nouveau mot de passe") : t("Se connecter")}</button>
            </form>
            {mode === "update" && <p className="text-sm text-muted-foreground">{t("Choisissez un nouveau mot de passe de huit caractères minimum.")}</p>}
            {mode === "signup" && <p className="text-sm text-muted-foreground">{t("Vous êtes pêcheur ? Créez votre compte, puis demandez le rôle pêcheur après connexion.")} <Link className="underline" to="/verification">{t("Demander une vérification professionnelle")}</Link></p>}
            {needsEmailConfirmation && <p role="status" className="rounded-lg bg-secondary p-3 text-sm">{t("Ouvrez le lien reçu par e-mail pour activer votre compte.")}</p>}
            <p className="text-xs text-muted-foreground">{t("Ne partagez jamais votre mot de passe. Les données réelles ne seront accessibles que selon les permissions de votre compte.")}</p>
          </>
        )}
      </div>
    </div>
  );
}

