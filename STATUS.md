# Suivi d’achèvement — Marée Jersey

Référence locale : `b4a63527555c1110aa96c8af46478a898463b970` · branche de travail `codex/maree-completion-20261201`.

| Tâche | Responsable | Statut | Preuve / limite |
| --- | --- | --- | --- |
| Audit dépôt, Git, Docker/WSL, Bun, Supabase CLI, migrations | Orchestrateur | Validé | Lecture du clone local ; Docker 29.10.1, Bun 1.4.5, Supabase CLI 3.4.0 ; 54 migrations, 14 SQL + 2 tests shell ; stacks existantes cartographiées sans modification |
| Plan de travail et questions propriétaires | Orchestrateur | Validé | `PLAN.md`, `STATUS.md`, `QUESTIONS.md` commités dans `dfb985d` avant toute modification applicative |
| Worktree isolé | Orchestrateur | Validé | Branche neuve propre basée sur le commit local `b4a6352` ; dossier `.temp` du worktree source non copié |
| Installation des dépendances | Orchestrateur | Validé | `bun install --frozen-lockfile` avec Bun 1.4.5 ; 524 paquets installés ; pas de modification attendue du lockfile |
| Démarrage Supabase local avec projet et ports dédiés | Agent Supabase | À faire | Aucun nouveau conteneur n’a été démarré par cette recette |
| Reconstruction migrations et tests SQL/concurrence | À déléguer | À faire | Pas encore exécutés |
| Build, TypeScript, lint et Vitest | Agent parcours | À faire | Installation verrouillée terminée ; commandes de vérification pas encore lancées |
| Parcours authentification, commandes, factures et notifications | Agent parcours | À faire | Inspection de code seulement ; aucun compte local ou e-mail envoyé |
| Retrait du prototype assistant et des anciennes fixtures inutilisées | Agent surface de démo | À faire | Non inclus ni retiré du build à ce stade |
| QR et traçabilité | À déléguer | À faire | Inspection de code seulement ; aucun QR/scénario exécuté |
| Revue indépendante par bloc | Orchestrateur | À faire | Démarrera après les auteurs ; jusqu’à trois cycles de correction/relecture |
| Recette finale utilisateur | Testeur final distinct | À faire | Non exécutée |
| Données juridiques, administrateur initial, expéditeur e-mail | Propriétaire | Bloqué par informations externes | Voir `QUESTIONS.md` ; aucune valeur ou secret n’a été demandé dans ce document |

## Historique des preuves

- 2026-12-01 : inventaire read-only ; aucune compilation, suite de tests, reconstruction SQL, migration distante, fusion ou déploiement effectué.
- 2026-12-01 : inventaire Docker a montré des environnements existants, dont le projet `maree-jersey` avec ses ports par défaut ; aucune base/volume n’a été supprimé, réinitialisé ou modifié.
