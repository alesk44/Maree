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

La page publique `/admin` affiche encore un écran de démonstration alors que la route admin de `main` exige MFA et lit Supabase. Cloudflare affiche le Worker de production `698cc068`, déployé manuellement le 1er novembre 2026; son SHA source n’est pas affiché, donc l’origine précise de l’écart reste inconnue. Les builds Cloudflare directs sont suspendus depuis le 18 décembre. Le workflow GitHub vérifie la configuration, les tests et le build avant publication; il ne lance pas de migration SQL. Les runs `50558258382` (`f9ac585`) et `50662007257` (`2cb35958`) ont échoué à `Check production configuration`; checkout, installation, tests, build et déploiement ont été ignorés, et aucun de ces runs n’a publié sa révision. Le contrôle externe Cloudflare `Workers Builds: maree-jersey` échoue aussi sur les PR #33–#36; cause inconnue, aucun log consulté. Garder les builds directs suspendus. `MAREE_DOMAIN_READY` accepte l’URL `workers.dev` avec son callback Supabase; le domaine personnalisé reste la dernière étape.

Le stack Docker local répond au contrôle du 20 décembre à 18:26 UTC. Son historique local contient 66 versions, sans attente après application du marqueur no-op; `supabase test db --local` passe avec 17 fichiers et 524 assertions. Vector redémarre et Edge Runtime est arrêté; la cause reste inconnue. Aucun conteneur ni volume n’a été supprimé ou réinitialisé.

Supabase Auth utilise maintenant l’adresse du Worker comme URL principale et comme unique URL de retour autorisée. Google et la confirmation e-mail sont activés. Le SMTP personnalisé est désactivé et Supabase utilise son expéditeur par défaut, limité aux membres de l’équipe et non destiné à la production ([documentation SMTP Supabase](https://supabase.com/docs/guides/auth/auth-smtp)). Le compte `mareejersey@gmail.com` est confirmé et attribué admin; aucun facteur TOTP vérifié n’est présent au contrôle du 20 décembre. La route admin de `main` propose l’enrôlement MFA, mais le Worker public affiche encore l’ancienne page de démonstration. La réception des e-mails et le parcours admin AAL2 restent à recetter.

Avant le déploiement, terminer le compte admin et son MFA, les informations juridiques et de confidentialité, le statut GST, les conditions calendaires de l’abonnement, la configuration des e-mails et la vérification du lien Revolut. Ne marquez les indicateurs `MAREE_*_READY` du workflow que lorsque chaque point a été vérifié. Les variables et secrets de production doivent rester dans l’environnement GitHub `production`.

La mise en service reste bloquée tant que les contrôles `MAREE_*_READY`, les variables publiques et l’accès de déploiement ne sont pas vérifiés dans GitHub `production`. Après leur validation, le workflow gardé pourra publier depuis `main`. Vérifier ensuite l’accueil, l’inscription Google et e-mail, les parcours de réservation, les brouillons de facture, la traçabilité et le refus d’accès admin sans compte autorisé avec MFA. Le compte admin et les paramètres d’e-mail réels nécessitent une recette propriétaire.

## Suivi

- [PLAN.md](./PLAN.md) décrit les tâches restantes, leurs dépendances et leurs critères de sortie.
- [STATUS.md](./STATUS.md) décrit l’état observé et les preuves.
- [QUESTIONS.md](./QUESTIONS.md) liste les informations du propriétaire à confirmer.

