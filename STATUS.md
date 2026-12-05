# Statut de préparation — Marée Jersey

Mise à jour : 5 décembre 2026. Branche codex/maree-completion-20261201. Candidat local commité : 28e3cf4. `supabase/.temp/` reste non lu et non commité.

| Tâche | Responsable | Statut | Preuve / limite |
| --- | --- | --- | --- |
| Audit local Git, Docker, WSL, Bun, CLI et migrations | Orchestrateur | Validé | Docker 29.10.1, Bun 1.4.5, Supabase CLI 3.4.0; dépôt sur branche isolée |
| Préserver l’isolement | Orchestrateur | Validé | Stack maree-local-supabase-20261201, ports 55420–55427 et volumes propres identifiés; aucun conteneur/volume supprimé ou réinitialisé; .temp non lu |
| Adapter la configuration CLI v3 | Orchestrateur | Validé | [local_smtp]; migration list a nommé la cible locale 127.0.0.1:55422 |
| Appliquer les migrations locales | Orchestrateur | Validé | migration up a appliqué 4 fichiers, sans reset et sans cible distante |
| Contrats RLS, admin, paiement et notifications | Orchestrateur + relecteur sécurité | Validé | 14 fichiers pgTAP, 433 assertions passées; contrat paiement 32/32 |
| UI catalogue, factures, paiement et contenus publics | Orchestrateur + relecteurs métier/UI | Validé local | Guide/scanner, état vide du catalogue, traductions, correction de preuve et alertes revus; pas de recette navigateur interactive |
| Lint / TypeScript / Vitest / build | Orchestrateur + relecteur lint | Validé | lint 0; tsc 0; 7 fichiers Vitest/34 tests; build Cloudflare réussi avec avertissements non bloquants |
| Retirer la surface de démonstration publique | Orchestrateur + relecteur frontend | Validé statiquement | Badge/bannière/données preview retirés; assistant hors de public/; logo conservé |
| Tests de concurrence | Orchestrateur | Non exécuté | Scripts écrivent des fixtures qui persistent et attendent une URL DB par variable; pas de harness éphémère approuvé, aucune écriture lancée par ces scripts |
| Docker services accessoires | Orchestrateur | À diagnostiquer, non bloquant pour tests SQL | Postgres/Auth/Storage/Realtime/Studio sains; Vector redémarre; Edge Runtime arrêté |
| Compte admin réel mareejersey@gmail.com | Propriétaire + orchestrateur | À vérifier | Le contrat local confirme la logique après Auth confirmé; aucun compte Supabase distant consulté |
| Domaine, Google OAuth de production et URL de retour | Propriétaire + orchestrateur | À fournir/vérifier | Domaine exact prévu mardi 8 décembre; configuration réelle non vérifiée |
| SMTP/Resend et notifications réelles | Propriétaire + orchestrateur | À configurer/tester | Aucun e-mail externe envoyé |
| Mentions légales, politique de confidentialité, GST Jersey | Propriétaire | Bloquant lancement commercial | Informations vérifiées nécessaires, aucun détail inventé |
| Lien Revolut | Propriétaire + orchestrateur | À vérifier | Intégré en paiement manuel; cible/montant non testés, aucun paiement tenté |
| Migration distante et déploiement | Orchestrateur | Non effectués | Historique du projet production inconnu; aucun merge, migration distante ou déploiement |
| Office agents Gmail/factures | Après lancement | Planifié | À cadrer avec validation humaine avant envoi ou rapprochement |

## Vérifications et corrections

- Un premier pgTAP ciblé a relevé deux attentes de message incorrectes; le test a été réaligné sur le RPC existant puis rejoué à 32/32.
- Une première suite complète a relevé le test d’insertion de document qui demandait un id sans privilège de colonne; le test utilise maintenant l’ID généré par la base, comme l’interface réelle. La suite complète a ensuite réussi à 14/14 fichiers et 433/433 assertions.
- Le rapport des relectures indépendantes est dans docs/work/reports/review-2026-12-05.md.
