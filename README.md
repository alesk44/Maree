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

Le correctif applicatif de la PR #37 a été fusionné par le commit 7d214f5b, puis les documents de suivi ont été mis à jour par la PR #38, dont le commit de fusion est 444a8a23 (HEAD actuel de main). Ce correctif complète l’enrôlement MFA admin et protège les retours de connexion. Les workflows Build verification, Marée CI, Verify et Database Contract passent sur le commit applicatif fusionné.

Le run de production #343 s’est arrêté à Check production configuration. Checkout, installation, tests, build et Deploy production Worker ont été ignorés; aucun déploiement n’a eu lieu. La dernière observation documentée du Worker public était la version manuelle 698cc068 avec un écran admin de démonstration. Cette version n’a pas été revérifiée dans cette session.

Les builds Cloudflare directs sont suspendus selon le dernier contrôle du 18 décembre. Le workflow GitHub est la voie de publication gardée et n’applique aucune migration SQL. Ne pas contourner les critères de configuration ou marquer un indicateur de préparation sans preuve. Le domaine personnalisé reste la dernière étape; workers.dev est l’adresse provisoire.

## Suivi

- [PLAN.md](./PLAN.md) décrit les tâches restantes, leurs dépendances et leurs critères de sortie.
- [STATUS.md](./STATUS.md) décrit l’état observé et les preuves.
- [QUESTIONS.md](./QUESTIONS.md) liste les informations du propriétaire à confirmer.

