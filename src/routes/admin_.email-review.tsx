import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/lib/i18n";
import { AdminMfaGate } from "@/components/admin-mfa-gate";

export const Route = createFileRoute("/admin_/email-review")({
  validateSearch: (search: Record<string, unknown>) => ({
    token: typeof search["token"] === "string" ? search["token"] : "",
    action: (search["action"] === "approved" || search["action"] === "rejected" ? search["action"] : "") as "approved" | "rejected" | "",
  }),
  head: () => ({ meta: [
    { title: "Confirmation administrateur — Marée Jersey" },
    { name: "referrer", content: "no-referrer" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: EmailReviewPage,
});

function EmailReviewPage() {
  const { token, action } = Route.useSearch();
  return <AdminMfaGate><EmailReviewContent token={token} action={action}/></AdminMfaGate>;
}

export function EmailReviewContent({ token, action }: { token: string; action: "approved" | "rejected" | "" }) {
  const { t } = useLanguage();
  const navigate = useNavigate({ from: "/admin/email-review" });
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<"approved" | "rejected" | null>(null);
  const valid = /^[0-9a-f]{64}$/.test(token) && (action === "approved" || action === "rejected");

  const confirm = async () => {
    if (!valid || busy || result) return;
    setBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke("review-verification-email-action", {
        body: { token, action },
      });
      if (error || !data?.ok) {
        toast.error(t("Lien invalide ou expiré."));
        return;
      }

      const confirmedAction = action as "approved" | "rejected";
      setResult(confirmedAction);
      toast.success(confirmedAction === "approved" ? t("Compte approuvé.") : t("Demande refusée."));
      try {
        await navigate({ search: { token: "", action: "" }, replace: true });
      } catch {
        // Keep the confirmation visible while removing the one-time token from
        // the address bar even if client-side navigation itself fails.
        window.history.replaceState(window.history.state, "", window.location.pathname);
      }
    } catch {
      toast.error(t("Impossible de contacter le service. Réessayez."));
    } finally {
      setBusy(false);
    }
  };

  return <main className="mx-auto grid max-w-xl gap-5 px-4 py-12">
    <section className="card grid gap-4 p-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-accent">{t("Marée Jersey · Confirmation sécurisée")}</p>
      <h1 className="font-display text-3xl font-semibold">{t("Décision sur une demande")}</h1>
      {result ? <p role="status" className="text-sm">{result === "approved" ? t("Le compte a été approuvé et ses droits professionnels ont été activés.") : t("La demande a été refusée.")}</p>
        : !valid ? <p role="alert" className="text-sm text-destructive">{t("Ce lien est incomplet ou invalide.")}</p>
        : <>
          <p className="text-sm text-muted-foreground">{action === "approved" ? t("Tu vas approuver cette demande et attribuer le rôle professionnel demandé.") : t("Tu vas refuser cette demande. Le compte ne recevra pas les droits professionnels.")}</p>
          <p className="text-xs text-muted-foreground">{t("La décision ne sera prise qu'après ce clic. Le lien est à usage unique et expire après 24 heures.")}</p>
          <button className={action === "approved" ? "btn btn-accent" : "btn border border-destructive/40 text-destructive"} type="button" disabled={busy} onClick={() => void confirm()}>
            {busy ? t("Traitement…") : action === "approved" ? t("Confirmer l’approbation") : t("Confirmer le refus")}
          </button>
        </>}
      <Link className="btn w-fit" to="/admin">{t("Ouvrir l’espace administrateur")}</Link>
    </section>
  </main>;
}
