# Statut de préparation — Marée Jersey

Mise à jour : 13 décembre 2026. Branche `codex/maree-completion-20261201`, rebasée sur `origin/main`; PR brouillon [#27](https://github.com/alesk44/Maree/pull/27). `supabase/.temp/` reste non lu et hors Git.

## État des blocs

| Tâche | Responsable | Statut | Preuve / limite |
| --- | --- | --- | --- |
| Audit du dépôt, Docker et stack local | Orchestrateur | Validé | Docker 29.10.1; stack isolé `maree-local-supabase-20261201`; services principaux sains, Vector redémarre; autres stacks/volumes préservés |
| Migration locale AAL2 / facturation | Auteur SQL + orchestrateur | CI fraîche réussie | `160000` et première version de `160001` appliquées à `127.0.0.1:55422`; source finale de `160001` validée par les workflows CI frais |
| Contrats SQL/RLS | Auteur SQL + relecteur indépendant | Validé par CI fraîche | Ancienne version locale : 15/508 PASS; sources actuelles : 15 fichiers / 514 assertions; workflow migration et Database Contract PASS sur `2b28f70` |
| MFA/TOTP de l’espace admin | Auteur frontend + relecteur indépendant | Validé localement | Contenu masqué jusqu’à AAL2; scénarios de refus, réussite et retry testés |
| Confirmation de compte par e-mail | Auteur frontend/Edge + relecteur | Validé par tests locaux, exécution Edge non vérifiée | Token hex 64 caractères, action explicite, JWT utilisateur, AAL2; tests UI; Deno absent, aucun test réel de fonction |
| Traitement des erreurs et Realtime admin | Auteur frontend + relecteur | Validé par revue et tests de projet | Échecs réseau capturés; données financières périmées vidées en cas d’échec; changements de session invalidant les chargements précédents |
| Lint / TypeScript / Vitest / build | Orchestrateur + relecteurs | Validé localement | Lint PASS; tsc PASS; Vitest 9 fichiers / 41 tests PASS; build Workers PASS avec avertissements non bloquants |
| Projet Supabase officiel | Orchestrateur | Lecture seule, sain | `ACTIVE_HEALTHY`; statut, historique, métadonnées et agrégats booléens/comptages seulement; aucune ligne individuelle, clé ou secret consulté |
| Réconciliation du schéma distant | Orchestrateur | Bloquant migration distante | Historique jusqu’à `20261103220545`; 14 migrations locales manquantes; deux tables et trois colonnes locales absentes côté distant |
| Recette Google OAuth, SMTP, compte admin et Revolut | Propriétaire + orchestrateur | Non vérifiée | Compte Auth propriétaire absent/non confirmé; ancienne identité admin allowlistée sans MFA vérifié; aucun e-mail ou paiement réel testé |
| Domaine et informations juridiques | Propriétaire | À fournir | Domaine, entité/adresse, politique de confidentialité, conditions et statut GST non confirmés |
| Publication / PR | Orchestrateur | Branche publiée; CI verte | PR #27 brouillon; cinq workflows PASS sur `2b28f70` |
| Merge / déploiement | Orchestrateur | Non effectué | PR brouillon; aucun merge ni déploiement |
| Migration distante / déploiement public | Orchestrateur | Non effectué | Aucun changement distant ni déploiement dans cette session |
| Office Gmail et factures | Après mise en service | Planifié | Processus à cadrer; toute émission/validation reste supervisée par une personne |

## Vérifications effectuées

- `npm run lint` : réussite.
- `node node_modules/typescript/bin/tsc --noEmit` : réussite.
- `npm test` avec URL Supabase locale fictive et clé publique fictive (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`) : 9 fichiers, 41 tests Vitest réussis; le test de routage ne lance aucune requête réseau. Sans ces variables requises par `src/lib/supabase.ts`, un lancement nu échoue avant le test de routage.
- `npm run build` : bundle client, SSR et module Cloudflare Workers générés; avertissements Vite/Wrangler non bloquants.
- `npm exec --yes --package=supabase@3.4.0 -- supabase test db` : 15 fichiers, 508 assertions PASS sur `127.0.0.1:55422` avant les six assertions bootstrap finales. La suite source finale (15 fichiers / 514 assertions prévues) passe les workflows Supabase migration tests et Database Contract en CI fraîche sur `2b28f70`.
- Les agents spécialisés auteur/relecteur SQL et frontend ont fini leur revue. Deno et une recette navigateur authentifiée ne sont pas disponibles/vérifiés.

## Décision actuelle

Le candidat est validé en local pour compilation et tests UI; la révision SQL finale passe la CI fraîche (cinq workflows verts sur `2b28f70`). Il n’est pas prêt pour ouverture publique : migrations désynchronisées, compte propriétaire à créer/confirmer, MFA, domaine et intégrations externes non validés. Aucun secret n’a été consulté; aucun reset, merge, migration distante ou déploiement n’a été fait.
