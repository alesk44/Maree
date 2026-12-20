# Marée Jersey

Marée Jersey met en relation les pêcheurs et les restaurants de Jersey pour publier des prises disponibles, gérer les réservations et conserver la traçabilité des lots.

Stack : TanStack Start, React, TypeScript, Supabase Auth/Postgres/Storage/Realtime et Cloudflare Workers. Bun 1.4.5 est la version utilisée par la CI.

## Parcours utilisateur

- Les comptes se créent par e-mail ou Google. Les nouveaux comptes commencent avec le rôle restaurant. Un pêcheur demande l’accès professionnel et doit être approuvé avant de publier.
- Le catalogue contient uniquement les lots publiés par de vrais comptes pêcheurs. Il ne charge aucun jeu de données de démonstration.
- Le restaurant réserve un lot disponible; le pêcheur gère la commande, son suivi et son QR de traçabilité. Le téléchargement du QR en SVG est fusionné et couvert par les contrôles CI; l’impression et le scan sur téléphone restent à vérifier.
- Le pêcheur et le restaurant s’envoient leurs factures produits directement par e-mail. L’application ouvre un brouillon `mailto:`; chaque entreprise vérifie l’adresse, joint sa facture et l’envoie.
- Le tarif visé de l’abonnement Marée est de 19,99 £ par mois. Le règlement par Revolut est externe et rapproché manuellement; les paiements récurrents, les frais, la GST, la durée et la résiliation ne sont pas automatisés et restent à confirmer. Marée n’encaisse pas le prix des produits.

## Développement local

Prérequis : Docker Desktop, Bun 1.4.5 et Supabase CLI 3.4.0 (ou version approuvée dans la CI).

```sh
bun install --frozen-lockfile
bunx supabase start
bun run dev
```

Le `supabase/config.toml` utilise le projet Docker isolé `maree-local-supabase-20261201` sur les ports dédiés 55420–55427. Le stack existant a été identifié par ses labels Docker et ses volumes propres; ne change pas son `project_id` ni ces ports. `supabase start` ne doit servir que si ce stack est arrêté et qu’il est certain de démarrer le même projet local. N’attache pas ce dossier à un projet distant. En CLI v3, les commandes ciblent le local par défaut; n’ajoute pas `--remote`. N’utilise pas `db reset`.

Le frontend attend `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY` dans l’environnement local. Pour afficher seulement l’URL et la clé publique sans imprimer les lignes secrètes de la sortie CLI, filtre le statut ainsi :

```powershell
supabase status --output env | Select-String -Pattern '^(API_URL|PUBLISHABLE_KEY)='
```

Utilise ces deux valeurs pour `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY`. Ne mets jamais une clé `service_role` dans une variable `VITE_*`, le dépôt ou le navigateur.

## Vérifications

```sh
bun run lint
bun run test
bunx tsc --noEmit
bun run build
```

La suite Vitest doit recevoir des valeurs locales de test si Supabase n’est pas configuré; elle ne contacte pas le réseau :

```powershell
  $env:VITE_SUPABASE_URL = 'http://127.0.0.1:55421'
$env:VITE_SUPABASE_PUBLISHABLE_KEY = 'local-test-placeholder'
bun run test
```

Les migrations et contrats SQL sont dans `supabase/migrations/` et `supabase/tests/`. Depuis cette worktree, les commandes sans `--remote` visent le stack local : `supabase migration list`, puis `supabase migration up` pour les migrations en attente, puis `supabase test db`. Ne lance jamais `db reset` pendant cette recette. Les scénarios de compte, e-mail, paiement, admin et scan doivent être testés avec des comptes synthétiques locaux et Mailpit avant la recette.

## Mise en production

Le Worker Cloudflare est nommé `maree-jersey` et l’adresse publique actuelle est [maree-jersey.alexozo44760.workers.dev](https://maree-jersey.alexozo44760.workers.dev). L’achat du domaine personnalisé est reporté.

La page publique `/admin` affiche un écran de démonstration, alors que la route admin de `main` exige MFA et lit Supabase. Cloudflare affiche le Worker de production en version `698cc068`, déployée manuellement par Wrangler le 1er novembre 2026 à 20:05:56 UTC. Cloudflare n’affiche pas le SHA source; l’origine exacte de l’écart n’est pas établie. Le dépôt reste connecté à Cloudflare, mais les builds directs sont suspendus depuis le 18 décembre 2026. PR #32 a fusionné dans `main` le workflow `.github/workflows/deploy-cloudflare.yml`, déclenché par un push sur `main` ou manuellement. Il vérifie la configuration, exécute les tests et le build avant publication; il ne lance pas de migrations SQL. Le run #339 sur `cd74dceb357ccd1cb2a461c30f6f0dfc3e821945` et le run `50558258382` sur `f9ac585` se sont arrêtés au contrôle `Check production configuration`; checkout, installation, tests, build et déploiement ont été ignorés. Le run `50558258382` n’a pas déployé cette révision. Garder les builds directs Cloudflare suspendus. Le contrôle `MAREE_DOMAIN_READY` accepte l’URL publique `workers.dev` avec son callback Supabase; le domaine personnalisé reste la dernière étape.

Le 16 décembre 2026, les 16 migrations locales absentes ont été appliquées au projet Supabase officiel par une transaction via l’API de migrations. Les versions historiques originales ont été conservées dans `supabase_migrations.schema_migrations`. Le dépôt inclut un marqueur local no-op pour la version d’exécution générée par l’API. La migration `fisher_cancellation_indemnity_fk_indexes` a ensuite été appliquée; ses deux index ont été contrôlés valides et prêts. La version d’origine `20261216120000` et la version générée par l’API `20261216170255` sont inscrites dans l’historique. Le marqueur local conserve la seconde entrée. Le contrôle en lecture seule du 18 décembre constatait 64 versions dans l’historique distant et 64 fichiers de migration dans le `main` de cette date (dernière version `20261216170255`); le projet était `ACTIVE_HEALTHY`. Depuis, PR #34 a ajouté dans `main` la migration `20261219000512_reconcile_maree_admin_bootstrap_function.sql`; elle a été appliquée uniquement au stack Docker local et les tests locaux passent (17 fichiers pgTAP / 524 assertions). Aucune migration distante n’a été exécutée depuis le contrôle du 18 décembre; l’historique distant doit être revérifié et cette migration traitée avant de marquer `MAREE_MIGRATIONS_READY=true`.

Supabase Auth utilise maintenant l’adresse du Worker comme URL principale et comme unique URL de retour autorisée. Google et la confirmation e-mail sont activés. Le SMTP personnalisé est désactivé et Supabase utilise son expéditeur par défaut, limité aux membres de l’équipe et non destiné à la production ([documentation SMTP Supabase](https://supabase.com/docs/guides/auth/auth-smtp)). L’inscription réelle, le MFA admin et la réception des e-mails doivent encore être vérifiés avec les comptes du propriétaire.

Avant le déploiement, terminer le compte admin et son MFA, les informations juridiques et de confidentialité, le statut GST, les conditions calendaires de l’abonnement, la configuration des e-mails et la vérification du lien Revolut. Ne marquez les indicateurs `MAREE_*_READY` du workflow que lorsque chaque point a été vérifié. Les variables et secrets de production doivent rester dans l’environnement GitHub `production`.

La mise en service reste bloquée tant que les contrôles `MAREE_*_READY`, les variables publiques et l’accès de déploiement ne sont pas vérifiés dans GitHub `production`. Après leur validation, le workflow gardé pourra publier depuis `main`. Vérifier ensuite l’accueil, l’inscription Google et e-mail, les parcours de réservation, les brouillons de facture, la traçabilité et le refus d’accès admin sans compte autorisé avec MFA. Le compte admin et les paramètres d’e-mail réels nécessitent une recette propriétaire.

## Suivi

- [PLAN.md](./PLAN.md) décrit les tâches restantes, leurs dépendances et leurs critères de sortie.
- [STATUS.md](./STATUS.md) décrit l’état observé et les preuves.
- [QUESTIONS.md](./QUESTIONS.md) liste les informations du propriétaire à confirmer.

