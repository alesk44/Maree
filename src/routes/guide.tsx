import { useLanguage } from "@/lib/i18n";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/ui-bits";

export const Route = createFileRoute("/guide")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Guide utilisateur — Marée Jersey" },
      { name: "description", content: "Créer un compte et utiliser le marché Marée Jersey." },
      { property: "og:title", content: "Guide utilisateur — Marée Jersey" },
      { property: "og:description", content: "Inscription, commandes, factures e-mail et traçabilité." },
    ],
  }),
  component: GuidePage,
});

function GuidePage() {
  const { t } = useLanguage();

  return (
    <main className="mx-auto grid max-w-3xl gap-8 px-4 py-10">
      <PageHeader
        title={t("Guide utilisateur")}
        sub={t("Utilisez votre vrai compte pour publier des prises, réserver et échanger les factures.")}
      />

      <section className="card grid gap-4 p-6">
        <h2 className="text-xl font-semibold">{t("Créer un compte")}</h2>
        <ol className="list-decimal space-y-3 pl-5">
          <li>
            <Link className="underline" to="/connexion">{t("Inscrivez-vous ou connectez-vous")}</Link>{" "}
            {t("avec votre e-mail professionnel ou Google.")}
          </li>
          <li>{t("Complétez le profil de votre entreprise et vérifiez l’adresse e-mail qui recevra les brouillons de facture.")}</li>
          <li>
            {t("Les pêcheurs envoient une demande de vérification et attendent l’approbation de l’administration avant de publier des lots.")}{" "}
            <Link className="underline" to="/verification">{t("Envoyer une demande de vérification")}</Link>.
          </li>
        </ol>
      </section>

      <section className="card grid gap-4 p-6">
        <h2 className="text-xl font-semibold">{t("Commandes et traçabilité")}</h2>
        <ol className="list-decimal space-y-3 pl-5">
          <li><Link className="underline" to="/catalogue">{t("Consultez le catalogue")}</Link>{" "}{t("pour voir les lots réellement publiés par les pêcheurs.")}</li>
          <li>{t("Un restaurant réserve un lot disponible. Le pêcheur gère ensuite la commande depuis son espace professionnel.")}</li>
          <li>{t("Un pêcheur approuvé crée un QR de traçabilité pour son lot. Après lecture, ouvrez le lien Marée affiché par le scanner pour consulter les informations du lot associé au jeton.")}</li>
        </ol>
      </section>

      <section className="card grid gap-3 p-6">
        <h2 className="text-xl font-semibold">{t("Factures et paiements")}</h2>
        <p>{t("Après la livraison, le pêcheur et le restaurant échangent directement leur facture produits par e-mail. L’application ouvre un brouillon; vérifiez le destinataire, joignez votre facture et envoyez-la vous-même.")}</p>
        <p>{t("L’abonnement Marée coûte 19,99 £ par mois civil complet. Les frais de service applicables apparaissent sur le relevé mensuel et se règlent séparément des factures produits.")}</p>
        <p>{t("Les paiements Marée via Revolut sont manuels. Après le paiement, déclarez-le dans le relevé; l’équipe vérifie la référence avant de marquer le règlement confirmé.")}</p>
        <p className="text-sm text-muted-foreground">{t("Marée ne reçoit ni n’enregistre les paiements dus entre pêcheurs et restaurants.")}</p>
      </section>

      <Link className="btn btn-accent w-fit" to="/connexion">{t("Accéder à mon compte")}</Link>
    </main>
  );
}
