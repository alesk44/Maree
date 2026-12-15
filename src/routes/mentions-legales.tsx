import { createFileRoute, Link } from "@tanstack/react-router";
import { useLanguage } from "@/lib/i18n";

export const Route = createFileRoute("/mentions-legales")({
  head: () => ({
    meta: [
      { title: "Informations légales — Marée Jersey" },
      { name: "description", content: "Éditeur et fonctionnement de Marée Jersey." },
    ],
  }),
  component: LegalPage,
});

function LegalPage() {
  const { t } = useLanguage();

  return (
    <main className="mx-auto grid max-w-4xl gap-8 px-4 py-10">
      <header className="grid gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Marée Jersey</p>
        <h1 className="font-display text-4xl font-semibold">{t("Informations légales")}</h1>
        <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm" role="status">
          {t("Les informations juridiques de l’éditeur et les conditions complètes sont en cours de validation. Elles doivent être publiées avant l’ouverture commerciale.")}
        </p>
      </header>

      <section className="grid gap-3">
        <h2 className="text-2xl font-semibold">{t("Éditeur et contact")}</h2>
        <p>{t("Nom du service : Marée Jersey")}</p>
        <p>
          {t("Contact :")}{" "}
          <a className="underline" href="mailto:mareejersey@gmail.com">mareejersey@gmail.com</a>
        </p>
        <p className="text-sm text-muted-foreground">
          {t("L’identité juridique, la forme, l’adresse professionnelle et le numéro d’enregistrement éventuel doivent être confirmés par le propriétaire avant l’ouverture commerciale.")}
        </p>
      </section>

      <section className="grid gap-3">
        <h2 className="text-2xl font-semibold">{t("Rôle et paiements")}</h2>
        <p>{t("La plateforme met en relation les pêcheurs et les restaurants. Le pêcheur reste le vendeur des produits; les deux entreprises échangent leurs factures produits directement par e-mail et règlent ces factures entre elles.")}</p>
        <p>{t("L’abonnement Marée est de 19,99 £ par mois civil complet. Les frais de service applicables sont présentés dans l’application et regroupés sur le relevé mensuel. Les paiements à Marée par Revolut sont externes et vérifiés manuellement.")}</p>
        <p>{t("Les relevés affichés dans l’application sont des récapitulatifs et ne remplacent pas une facture fiscale.")}</p>
      </section>

      <section className="grid gap-3">
        <h2 className="text-2xl font-semibold">{t("Données personnelles")}</h2>
        <p>{t("Le service traite les coordonnées de compte et d’entreprise, les commandes, les demandes de vérification et les informations de traçabilité nécessaires à son fonctionnement.")}</p>
        <p>{t("La politique de confidentialité et les règles de conservation doivent être validées et publiées avant d’accepter des utilisateurs réels.")}</p>
      </section>

      <Link className="btn w-fit" to="/">{t("Retour à l’accueil")}</Link>
    </main>
  );
}
