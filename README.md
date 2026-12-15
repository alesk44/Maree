# Marée Jersey

Marée Jersey met en relation les pêcheurs et les restaurants de Jersey pour publier des prises disponibles, gérer les réservations et conserver la traçabilité des lots.

Stack : TanStack Start, React, TypeScript, Supabase Auth/Postgres/Storage/Realtime et Cloudflare Workers. Bun 1.4.5 est la version utilisée par la CI.

## Parcours utilisateur

- Les comptes se créent par e-mail ou Google. Les nouveaux comptes commencent avec le rôle restaurant. Un pêcheur demande l’accès professionnel et doit être approuvé avant de publier.
- Le catalogue contient uniquement les lots publiés par de vrais comptes pêcheurs. Il ne charge aucun jeu de données de démonstration.
- Le restaurant réserve un lot disponible; le pêcheur gère la commande, son suivi et son QR de traçabilité.
- Le pêcheur et le restaurant s’envoient leurs factures produits directement par e-mail. L’application ouvre un brouillon `mailto:`; chaque entreprise vérifie l’adresse, joint sa facture et l’envoie.
- L’abonnement Marée est de 19,99 £ par mois civil complet, plus les frais applicables indiqués sur le relevé. Les paiements Marée via Revolut sont externes et manuels; une déclaration reste à vérifier par l’administration. Marée n’encaisse pas le prix des produits.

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

Le seul chemin de déploiement documenté est le workflow manuel `.github/workflows/deploy-cloudflare.yml`, limité à `main` et au Worker `maree-jersey`. Il vérifie les indicateurs de préparation et variables techniques, exécute les tests Vitest puis le build avant `wrangler deploy`. Il ne joue pas les migrations SQL et ne peut pas vérifier lui-même le domaine, l’OAuth, le courrier, le cadre légal ni l’historique du projet Supabase. `npm run deploy` n’est volontairement pas exposé. Les indicateurs `MAREE_*_READY` sont des attestations manuelles, pas des preuves automatiques; les règles de protection GitHub pour l’environnement `production` doivent être configurées et vérifiées dans les paramètres du dépôt avant tout lancement.

Avant d’ouvrir le service :

1. Acheter et configurer le domaine; autoriser l’origine et le callback Google dans Supabase Auth.
2. Vérifier l’historique des migrations du projet cible et comparer le schéma au résultat des tests locaux avant toute migration distante.
3. Confirmer la connexion Auth de `mareejersey@gmail.com`; la migration ajoute alors cet identifiant vérifié à l’accès administrateur. Le rôle métier du profil reste distinct.
4. Configurer SMTP, Resend et les paramètres e-mail dans leurs gestionnaires de secrets, sans copier de secrets dans Git ou le chat.
5. Valider les informations légales, la politique de confidentialité, le statut GST et les règles de vente applicables à Jersey.
6. Vérifier le lien Revolut et les modalités d’un paiement manuel; le clic sur le lien ne confirme pas un règlement.

Le propriétaire a autorisé la préparation du lancement. Le workflow vérifie que les indicateurs sont explicitement attestés, que les variables nécessaires existent et que la référence Supabase concorde avec l’URL configurée. Il ne prouve pas lui-même que les contrôles métier et externes ci-dessus sont satisfaits.

## Suivi

- [PLAN.md](./PLAN.md) — audit et feuille de route.
- [STATUS.md](./STATUS.md) — statut et preuves.
- [QUESTIONS.md](./QUESTIONS.md) — informations de propriétaire à fournir.
