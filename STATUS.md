# Suivi d’achèvement — Marée Jersey

Référence locale : branche de travail `codex/maree-completion-20261201`, HEAD `675e2ca`. L’addendum du 4 décembre dans `PLAN.md` remplace les décisions preview du 1er décembre.

| Tâche | Responsable | Statut | Preuve / limite |
| --- | --- | --- | --- |
| Audit dépôt, Git, Docker/WSL, Bun, Supabase CLI, migrations | Orchestrateur | Validé | Docker 29.10.1 répond; Bun 1.4.5; Supabase CLI 3.4.0; seule la distro système `docker-desktop` est configurée en WSL 2; 54 migrations et 14 contrats SQL + 2 scripts shell |
| Plan de travail et questions propriétaires | Orchestrateur | Validé | `PLAN.md`, `STATUS.md`, `QUESTIONS.md` commités dans `dfb985d` avant toute modification applicative |
| Worktree isolé | Orchestrateur | Validé | Branche `codex/maree-completion-20261201` basée sur le commit local `b4a6352` |
| Installation des dépendances | Orchestrateur | Validé | `bun install --frozen-lockfile` avec Bun 1.4.5 ; 524 paquets installés ; pas de modification attendue du lockfile |
| Revue parcours métier | Agent métier | En cours | P1 relevés: activation de l’abonnement sans preuve de paiement et aucune intégration Revolut; rapport final/tests attendus |
| Revue sécurité Supabase | Agent sécurité | À corriger | P1 confirmé statiquement: INSERT de justificatif peut définir soi-même `review_status='approved'`; hypothèse Gateway JWT sur décision e-mail à vérifier localement; autres bloqueurs dans le rapport agent |
| Revue interface et livraison | Agent UI/QA | Rapport reçu | `npm run build` exit 0; `npm test` échoue sans vars de test, puis 33/33 passent avec deux placeholders locaux; routes HTTP 200; pas de test interactif; assistant prototype toujours dans build |
| Stack Supabase locale isolée | Orchestrateur | À diagnostiquer | Conteneurs `maree-local-supabase-20261201` présents sur 55421–55427; services principaux démarrés; Vector redémarre; provenance non établie; aucun conteneur/volume modifié dans cette session |
| Retrait preview et données fictives du produit | Orchestrateur après audit | À faire | Décision propriétaire du 4 décembre ; fixtures réservées aux tests |
| Lien Revolut Pro pour l’abonnement | Orchestrateur après revue métier | À vérifier | URL fournie par le propriétaire ; cible, montant fixe/récurrent et confirmation de paiement non vérifiés |
| Compte administrateur initial | Propriétaire + orchestrateur | À faire | Identité connue (`mareejersey@gmail.com`), compte Supabase Auth et rôle admin non confirmés |
| Reconstruction migrations et tests SQL/concurrence | Orchestrateur | À faire | Pas encore exécutés par cette session |
| Parcours authentification, commandes, factures et notifications | Orchestrateur | À faire | Aucun parcours interactif local validé, aucun e-mail envoyé |
| Retrait du prototype assistant et des anciennes fixtures inutilisées | Orchestrateur après revues | À faire | Commit de l’agent surface non intégré ; candidat actuel à vérifier |
| QR et traçabilité | Orchestrateur | À faire | Inspection de code seulement ; aucun QR/scénario exécuté |
| Revue indépendante par domaine | Trois agents spécialisés | En cours | Revues métier et UI reçues en partie; sécurité a confirmé un P1; retests requis après corrections |
| Recette finale utilisateur | Testeur final distinct | À faire | Non exécutée |
| Domaine, OAuth, mentions légales et expéditeur e-mail | Propriétaire | À fournir avant mise en service | Domaine prévu mardi 8 décembre ; nom exact, informations légales et expéditeur manquants |
| Office Gmail/factures assisté par agents | Après lancement | Planifié | Demandé pour après lancement ; aucune lecture Gmail ni automatisation créée |

## Historique des preuves

- 2026-12-01 : inventaire read-only ; aucune compilation, suite de tests, reconstruction SQL, migration distante, fusion ou déploiement effectué.
- 2026-12-01 : inventaire Docker a montré des environnements existants, dont `maree-jersey` avec ses ports par défaut ; aucune base/volume n’a été supprimé, réinitialisé ou modifié.
- 2026-12-04 : trois agents spécialisés ont commencé des revues read-only indépendantes. Docker Desktop répond; le stack local dédié existe déjà, avec Vector en redémarrage. Aucun accès à `.temp` effectué.