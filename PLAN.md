# Plan d’achèvement et de mise en service — Marée Jersey

Mise à jour : 13 décembre 2026. Ce plan décrit le candidat local sur la branche `codex/maree-completion-20261201`. Il ne signifie pas que l’application est en production.

## État réel vérifié

- Dépôt : worktree `C:\Users\User\Documents\ChatGPT\maree\maree-completion-20261201`, branche `codex/maree-completion-20261201`, rebasée sur `origin/main` et publiée dans la PR brouillon [#27](https://github.com/alesk44/Maree/pull/27). Les dernières corrections SQL sont encore locales, pas encore poussées.
- Supabase officiel `maree-jersey` (`eu-west-2`) : `ACTIVE_HEALTHY`. Consultations read-only du statut, de l’historique, des métadonnées de schéma et de quelques agrégats booléens/comptages; aucune ligne individuelle, clé ou secret n’a été consulté.
- L’historique distant s’arrête à `20261103220545`. Le dépôt contient 14 migrations locales absentes de cet historique. Le schéma distant expose 14 tables publiques avec RLS activé et 0 ligne signalée pour chacune. Le diff relevé comprend deux tables et trois colonnes locales absentes à distance; la vue `public_fisher_directory` existe des deux côtés. Cet écart interdit de considérer une migration distante comme prête sans comparaison et plan de séquencement.
- Docker Desktop répond en version 29.10.1. Le stack Supabase local dédié `maree-local-supabase-20261201` utilise les ports 55420–55427. PostgreSQL, Auth, Storage, Realtime, Studio, Mailpit et Analytics sont sains; Vector redémarre. Les autres stacks et volumes trouvés sont restés intacts.
- Bun 1.4.5 et Supabase CLI 3.4.0 ont été lancés via `npm exec`; ils ne sont pas installés globalement dans cette session. La CLI cible locale a explicitement indiqué `127.0.0.1:55422`.
- Les migrations `20261213160000` et la première version de `20261213160001` ont été appliquées au stack local dédié, sans reset. Le fichier `160001` a ensuite été corrigé; le stack conserve donc la version antérieure et ne prouve pas le dernier SQL. La suite locale de cette version antérieure passe à 508 assertions; le candidat source actuel prévoit 514 et attend une validation CI sur base fraîche.
- Vérifications frontend après les dernières corrections : lint, TypeScript, 9 suites Vitest / 41 tests et build Cloudflare Workers réussis. Le build affiche des avertissements Vite/Wrangler non bloquants.
- Les revues spécialisées SQL/AAL2 et frontend ont terminé. Aucun contournement AAL2 n’a été relevé dans les chemins contrôlés. La revue a conduit à capturer les erreurs réseau, vider les anciennes données financières en cas d’échec de chargement et protéger les parcours administratifs avec TOTP/AAL2.
- L’Edge Function a été modifiée localement pour exiger un JWT utilisateur, une identité admin allowlistée et AAL2, sans `service_role`. Deno n’est pas installé : aucune vérification `deno check` ou recette réelle de la fonction n’a été exécutée.
- Le projet officiel n’a reçu aucune migration, aucun changement de fonction, merge ou déploiement dans cette session. `supabase/.temp/` est resté non lu et ne doit pas être ajouté à Git.

## Produit confirmé

Marée Jersey met en relation pêcheurs et restaurants de Jersey. Les factures de produits sont envoyées directement par e-mail entre ces entreprises. Marée prévoit un abonnement restaurant de 19,99 £ par mois et des frais de commande facturés sur relevé. Le règlement de Marée est externe et vérifié manuellement; aucun encaissement automatique n’est implémenté ni testé.

## Travail du candidat local

1. Sécurisation de l’espace admin par allowlist d’identité et niveau AAL2, avec configuration TOTP; le contenu admin reste masqué tant que le contrôle n’est pas réussi.
2. Protection de la revue d’inscription par e-mail : session admin AAL2, token à usage unique et action liée au lien, JWT utilisateur vers le RPC, suppression du token de l’URL après succès.
3. RLS/RPC admin durcis pour demandes, documents, notifications, factures, commandes, profils et stockage; les autorisations de lecture côté pêcheur restent distinctes.
4. Gestion des erreurs/réessais réseau et des rechargements Realtime pour les relevés admin.
5. Contrats pgTAP mis à jour pour modéliser les admins allowlistés avec AAL2 et refuser l’ancien rôle de profil isolé.

## Tâches restantes et dépendances

| Priorité | Tâche | Dépendance | Sortie vérifiable |
| --- | --- | --- | --- |
| P0 | Réconcilier l’historique distant et les 14 migrations locales manquantes | Comparaison complète des fichiers et état de sauvegarde/restauration contrôlé | Procédure ordonnée et revue SQL avant tout changement distant |
| P0 | Pousser les dernières corrections SQL et terminer les checks de la PR #27 | La branche distante n’inclut pas encore le dernier patch | Cinq workflows verts sur le commit précédent, puis tous verts sur le commit final et revue de migration terminée |
| P0 | Acheter/configurer le domaine canonique et les origines/callbacks OAuth | Domaine choisi | Connexion sur le domaine final observée |
| P0 | Configurer puis tester Google OAuth, SMTP et notifications | Domaine et secrets fournisseur saisis directement par le propriétaire dans les consoles | Scénarios e-mail/Google réels réussis sans partager de secrets dans le chat |
| P0 | Créer/confirmer le compte Auth `mareejersey@gmail.com`, puis vérifier son enrôlement TOTP | Connexion du propriétaire; le compte n’existe pas encore sur le projet officiel | Accès admin AAL2 réellement observé; le bootstrap différé conserve l’ancien grant jusqu’à confirmation |
| P0 | Fournir et valider mentions légales, confidentialité, conservation et statut GST Jersey | Informations du propriétaire/conseil | Pages et conditions exactes, sans valeurs inventées |
| P0 | Vérifier le lien Revolut Pro et le processus de rapprochement manuel | Compte Revolut du propriétaire | Procédure documentée; aucun paiement d’essai sans accord explicite |
| P1 | Recetter l’application dans un navigateur contre le stack local | Services locaux stables | Parcours inscr./connexion, rôles, demandes, commandes, QR, factures et notifications consignés |
| P1 | Exécuter les tests de concurrence avec une base éphémère isolée | Harness sans données persistantes | Courses stock/facturation démontrées |
| P1 | Déployer d’abord la version approuvée sur le domaine retenu | P0 achevés, CI verte, migration ordonnée approuvée | URL publique testée avec compte de démonstration |
| P2 | Préparer l’office Gmail/factures avec validation humaine | Processus opérationnel et périmètre autorisé | Brouillons et rapprochements supervisés avant tout envoi |

## Limites de lancement

Le candidat passe les tests de compilation et unitaires locaux. La suite SQL locale (508 assertions) correspond à la version déjà appliquée, pas au dernier fichier de migration; le candidat SQL actuel (514 assertions) doit passer la CI fraîche. L’application n’est pas validée sur le vrai domaine : OAuth, SMTP, compte admin, notifications et lien Revolut ne sont pas testés en conditions réelles. Les migrations locales et l’historique officiel diffèrent; rien ne doit être migré à distance avant réconciliation, création/confirmation du compte propriétaire et vérification d’une sauvegarde restaurable. Aucun déploiement n’a été fait.
