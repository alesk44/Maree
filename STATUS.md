# Statut de préparation — Marée Jersey

Mise à jour : 13 décembre 2026. Branche `codex/maree-completion-20261201`, rebasée sur `origin/main`; PR brouillon [#27](https://github.com/alesk44/Maree/pull/27). `supabase/.temp/` reste non lu et hors Git.

## État des blocs

| Tâche | Responsable | Statut | Preuve / limite |
| --- | --- | --- | --- |
| Audit du dépôt, Docker et stack local | Orchestrateur | Validé | Docker 29.10.1; stack isolé `maree-local-supabase-20261201`; services principaux sains, Vector redémarre; autres stacks/volumes préservés |
| Migration locale AAL2 | Auteur SQL + orchestrateur | Validé localement | `20261213160000` appliquée à `127.0.0.1:55422`, sans reset |
| Contrats SQL/RLS | Auteur SQL + relecteur indépendant | Validé localement | 15 fichiers / 498 assertions pgTAP PASS; aucun contournement AAL2 relevé dans les chemins examinés |
| MFA/TOTP de l’espace admin | Auteur frontend + relecteur indépendant | Validé localement | Contenu masqué jusqu’à AAL2; scénarios de refus, réussite et retry testés |
| Confirmation de compte par e-mail | Auteur frontend/Edge + relecteur | Validé par tests locaux, exécution Edge non vérifiée | Token hex 64 caractères, action explicite, JWT utilisateur, AAL2; tests UI; Deno absent, aucun test réel de fonction |
| Traitement des erreurs et Realtime admin | Auteur frontend + relecteur | Validé par revue et tests de projet | Échecs réseau capturés; données financières périmées vidées en cas d’échec; changements de session invalidant les chargements précédents |
| Lint / TypeScript / Vitest / build | Orchestrateur + relecteurs | Validé localement | Lint PASS; tsc PASS; Vitest 9 fichiers / 41 tests PASS; build Workers PASS avec avertissements non bloquants |
| Projet Supabase officiel | Orchestrateur | Lecture seule, sain | `ACTIVE_HEALTHY`; aucune clé, aucun secret et aucune donnée utilisateur consultés |
| Réconciliation du schéma distant | Orchestrateur | Bloquant migration distante | Historique jusqu’à `20261103220545`; 14 migrations locales manquantes; deux tables et trois colonnes locales absentes côté distant |
| Recette Google OAuth, SMTP, compte admin et Revolut | Propriétaire + orchestrateur | Non vérifiée | Aucune authentification réelle, réception d’e-mail, connexion admin ou transaction testée |
| Domaine et informations juridiques | Propriétaire | À fournir | Domaine, entité/adresse, politique de confidentialité, conditions et statut GST non confirmés |
| Publication / PR | Orchestrateur | Validé, CI partielle | Branche publiée et PR #27 ouverte en brouillon; Build verification, Marée CI et Verify PASS; Database Contract et Supabase migration tests en cours |
| Merge / déploiement | Orchestrateur | Non effectué | PR brouillon; aucun merge ni déploiement |
| Migration distante / déploiement public | Orchestrateur | Non effectué | Aucun changement distant ni déploiement dans cette session |
| Office Gmail et factures | Après mise en service | Planifié | Processus à cadrer; toute émission/validation reste supervisée par une personne |

## Vérifications effectuées

- `npm run lint` : réussite.
- `node node_modules/typescript/bin/tsc --noEmit` : réussite.
- `npm test` avec URL Supabase locale fictive et clé publique fictive (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`) : 9 fichiers, 41 tests Vitest réussis; le test de routage ne lance aucune requête réseau. Sans ces variables requises par `src/lib/supabase.ts`, un lancement nu échoue avant le test de routage.
- `npm run build` : bundle client, SSR et module Cloudflare Workers générés; avertissements Vite/Wrangler non bloquants.
- `npm exec --yes --package=supabase@3.4.0 -- supabase test db` : 15 fichiers, 498 assertions pgTAP réussies sur le stack local `127.0.0.1:55422`.
- Les agents spécialisés auteur/relecteur SQL et frontend ont fini leur revue. Deno et une recette navigateur authentifiée ne sont pas disponibles/vérifiés.

## Décision actuelle

Le candidat est validé en local pour compilation, tests UI et tests SQL, mais pas prêt pour ouverture publique. Les migrations distantes sont désynchronisées et les intégrations externes ne sont pas testées. Aucun secret n’a été consulté; aucun reset, merge, migration distante ou déploiement n’a été fait.
