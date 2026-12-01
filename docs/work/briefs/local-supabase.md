# Brief — Supabase local isolé, migrations et contrats

## Contexte et objectif

Lis `PLAN.md`, `QUESTIONS.md` et `AGENTS.md`. Le dépôt contient 54 migrations et 14 contrats pgTAP SQL, plus deux scripts de concurrence. Le CLI disponible est la version 3.4.0, alors que les workflows épinglent 3.0.0. Plusieurs projets/volumes locaux existent déjà ; `maree-jersey` utilise les ports par défaut et son Edge Runtime est arrêté.

## Fichiers que tu peux modifier

- `supabase/config.toml`
- `supabase/migrations/**` seulement pour un défaut de reconstruction reproductible
- `supabase/tests/**`
- `docs/work/reports/local-supabase.md`

Ne modifie aucun workflow GitHub ni fichier app/frontend.

## Tâche

1. Confirme le project ID et les ports de chaque stack avant d’en démarrer une. Choisis un project ID spécifique à cette recette et une plage de ports hôte non occupée. Vérifie aussi que ces ports ne sont pas déjà en écoute.
2. Modifie la configuration suivie seulement si nécessaire à une isolation durable dans ce worktree. Vérifie que le changement ne rend pas les scripts SQL dépendants des anciens ports.
3. Avant démarrage, confirme qu’aucun conteneur ni volume portant ton project ID n’existe. N’utilise jamais le nom `maree-jersey` ou un identifiant d’un autre test.
4. Démarre le projet Supabase local minimal, reconstruis uniquement sa base neuve depuis les migrations et exécute les contrats pgTAP et les deux scripts de concurrence.
5. Si une migration échoue, trouve la cause à partir des sorties locales, corrige seulement le défaut prouvé, puis refais toute la reconstruction et la suite affectée.

## Vérification et rapport

- Fournis les commandes réellement exécutées, les codes de sortie, le nombre de fichiers/assertions, les conteneurs/volumes propres à cette recette et les éventuels échecs.
- Ne déclare pas un test réussi sur la base d’un ancien log CI.
- Redirige les logs complets si nécessaire et ne restitue jamais les lignes de secrets/clé de service/URL avec mot de passe produites par le CLI. N’exécute aucune commande `status --output env`.
- Committe uniquement tes fichiers autorisés et écris le rapport dans `docs/work/reports/local-supabase.md`.

## Interdictions

Ne lance ni `supabase link`, ni `db push`, ni migration distante, ni requête distante, ni déploiement. N’inspecte pas les variables d’environnement ou secrets. Ne réinitialise aucun conteneur/volume existant. Aucun envoi d’e-mail externe.
