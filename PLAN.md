# Plan de préparation commerciale — Marée Jersey

Mise à jour : 20 décembre 2026. Source : dépôt GitHub `alesk44/Maree`, branche `main`, commit après PR #34 `f9ac58522701d95e61dcf70071f3ae4d8154d2e9`, plus contrôles locaux et Cloudflare explicités ci-dessous. Ce plan ne prétend pas que l’application est prête à vendre; le run `50558258382` sur `f9ac585` n’a pas déployé cette révision.

## État actuel observé

- Le produit contient les parcours de comptes e-mail/Google, demande de vérification pêcheur, catalogue, réservation, suivi, QR public, brouillons de facture par e-mail, déclaration Revolut manuelle et administration protégée par MFA.
- Le correctif Google `prompt=select_account` est fusionné dans PR #31 et les contrôles CI du commit de fusion sont verts. Le sélecteur de comptes n’a pas été démontré dans le parcours navigateur réel; le test du dépôt porte sur la construction de la requête.
- Le QR de traçabilité s’affiche et son lien se copie. Le téléchargement SVG et son test unitaire sont fusionnés dans PR #32; les contrôles CI sont verts. L’impression et le scan téléphone restent à vérifier. Le fichier contient le QR uniquement, pas une fiche complète de lot.
- Les entreprises se transmettent leurs factures par leurs propres e-mails; Marée ouvre seulement un brouillon. Marée ne produit pas de facture PDF et ne trace pas son envoi.
- Le lien Revolut reste externe, au montant variable réglé manuellement; l’admin fait le rapprochement.
- L’espace admin demande AAL2/TOTP. L’adresse propriétaire choisie est `mareejersey@gmail.com`; le dernier statut indique que le compte confirmé et le MFA ne sont pas encore configurés.
- PR #32 est fusionnée dans `main` (`cd74dceb`). PR #34 a ensuite fusionné la migration additive de bootstrap admin au commit `f9ac585`. Verify, builds, database-tests et database-contract étaient verts sur la PR; le check Cloudflare externe a échoué, cause inconnue.
- Sur `f9ac585`, le run de production `50558258382` a échoué à `Check production configuration`; checkout, tests, build et déploiement sont ignorés. Ce run n’a pas déployé cette révision.
- Smoke test HTTP du Worker public : `/`, `/catalogue`, `/connexion`, `/restaurant`, `/espace-pecheur` et `/admin` répondent 200. Limite : 200 ne valide ni connexion ni parcours métier. La page `/admin` ouverte affiche un tableau démo et un bouton de réinitialisation; ce contenu ne correspond pas à la route admin MFA/Supabase de `main`. La vue Cloudflare affiche la version de production `698cc068`, message « Manually deployed », source `Wrangler`, horodatage 1er novembre 2026 à 20:05:56 UTC. Le SHA source n’est pas affiché, donc l’origine exacte de l’écart n’est pas établie. Aucun déploiement correctif n’a encore remplacé cette page.
- Avec l’accord du propriétaire, Cloudflare `Disable builds` est activé; le dépôt reste connecté mais les publications Cloudflare directes depuis `main` sont suspendues. Aucun secret n’a été lu. Aucune variable/secrète de build Cloudflare n’était configurée.
- Docker Desktop est en cours d’exécution. Le Docker CLI a été vérifié en lecture seule depuis une session autorisée et les ports 55421 (API), 55422 (PostgreSQL), 55423 (Studio) et 55425 (Mailpit) ont répondu. Bun 1.4.5 fonctionne via son exécutable; le shell courant ne le résout pas encore par PATH. Supabase CLI 3.4.0 a servi aux migrations et tests locaux. Dans `maree-local-supabase-20261201`, DB, Studio, Auth, Realtime, Storage, Kong, Analytics et Mailpit sont disponibles; Vector redémarre avec code de sortie 0 et 19 redémarrages au dernier relevé. Aucun conteneur ni volume n’a été supprimé, arrêté ou réinitialisé.
- Vérification locale : les migrations en attente ont été appliquées au seul stack Docker local, sans reset. Les 65 migrations locales vont jusqu’à `20261219000512`; pgTAP passe sur 17 fichiers / 524 tests. L’historique distant n’a pas été modifié; le projet distant était à 64 versions au contrôle du 18 décembre et sa fonction admin correspondait déjà à la logique attendue.
- Après la fusion, Verify, les builds et Database Contract sur `f9ac585` sont verts. Le workflow de production a échoué au garde-fou sans lancer le build ni le déploiement. Le contrôle `Workers Builds: maree-jersey` échoue aussi sur la PR documentaire #33; sa cause reste inconnue.

- Vérifications locales sur le commit de base `cd74dce` : lint, TypeScript, tests unitaires (11 fichiers / 44 tests), build et pgTAP (17 fichiers / 524 tests) passent. La migration de rapprochement admin est fusionnée au commit `f9ac585`; Verify, builds, database-tests et Database Contract étaient verts sur sa PR. Le contrôle externe `Workers Builds: maree-jersey` échoue sur les PR #33 et #34, cause inconnue; détails non consultés.

## Tâches et dépendances

| # | Tâche | Dépendance | Critère vérifiable |
| --- | --- | --- | --- |
| 1 | Sécuriser le déploiement | PR #32 fusionnée; garde-fous main actifs; builds directs Cloudflare suspendus | Le workflow sur `main` vérifie readiness, tests et build avant publication. Les runs `#339` et `50558258382` se sont arrêtés au contrôle readiness; le run `50558258382` n’a pas déployé `f9ac585`. Le Worker public reste à la version manuelle `698cc068`. Maintenir la suspension Cloudflare directe. |
| 2 | Diagnostiquer Vector | Stack local accessible; préserver toutes les données existantes | Déterminer pourquoi Vector redémarre (exit 0, compteur 19 au dernier relevé); ne rien arrêter/réinitialiser. Les tests DB passent malgré ce service annexe. |
| 3 | Confirmer la CI après fusion #34 | Commit `f9ac585` | Verify, builds et Database Contract passés. Le workflow de production reste arrêté au garde-fou readiness. Lint, TypeScript, 44 tests unitaires, build et pgTAP 524/524 ont aussi passé localement. |
| 4 | Compléter compte et connexion | Compte owner confirmé, MFA configuré, OAuth pour l’origine publiée | E-mail/Google testés; choix d’un autre compte visible; accès admin refusé sans AAL2 et accordé avec AAL2. |
| 5 | Rendre les notifications e-mail opérationnelles | Choix/configuration du fournisseur par le propriétaire | Notifications d’inscription réellement reçues et erreurs de livraison compréhensibles; aucun secret partagé dans le chat. |
| 6 | Valider l’export QR et les parcours opérationnels | Étapes 3–5; CI de la branche | Téléchargement SVG testé, fichier imprimé/scanné sur téléphone; publication d’un lot réel, réservation, suivi et annulation testés avec deux comptes contrôlés. |
| 7 | Valider facturation et revenus | Décisions légales et commerciales du propriétaire | Confirmer £19.99/mois, période/résiliation, frais, GST, entité et mentions légales; tester la procédure Revolut sans paiement de test. |
| 8 | Déployer une version commercialisable | 1–7; contrôles GitHub renseignés selon preuves | Tous les indicateurs readiness conformes; workflow gardé vert; page live, connexions, commandes, QR et notifications recettés. |
| 9 | Acheter et raccorder le domaine | Étape 8 terminée, choix et budget confirmés par le propriétaire | Achat du domaine, DNS, origine Auth/Google actualisée et nouvelle recette en ligne. C’est la dernière étape. |

## Informations dont l’application a encore besoin

L’adresse admin et le MFA doivent être activés par le propriétaire. Le responsable et l’adresse légale, les coordonnées de contact, les règles de conservation et de confidentialité, le traitement GST, les conditions exactes d’abonnement/résiliation, l’émetteur des notifications et les critères d’approbation des pêcheurs doivent venir de décisions ou données réelles.

Le workflow de publication exige `MAREE_RELEASE_READY=true`, puis les indicateurs `MAREE_DOMAIN_READY`, `MAREE_AUTH_READY`, `MAREE_EMAIL_READY`, `MAREE_LEGAL_READY`, `MAREE_ADMIN_READY`, `MAREE_MIGRATIONS_READY` et `MAREE_PAYMENT_LINK_READY`. Le run #339 s’est arrêté au premier indicateur; les autres n’ont pas encore été vérifiés. Les variables de production doivent aussi inclure `CLOUDFLARE_ACCOUNT_ID`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PROJECT_REF`, `SUPABASE_PRODUCTION_PROJECT_REF` et `VITE_SUPABASE_PUBLISHABLE_KEY`, avec références de projet concordantes, ainsi que le secret de déploiement Cloudflare. La présence de ce secret peut être vérifiée par GitHub sans en lire la valeur.

## Preuves et limites

PR #31 et PR #32 sont fusionnées dans GitHub. Verify, Marée CI, Build verification et Database Contract sont verts sur `cd74dceb`; le workflow de publication #339 s’est arrêté au contrôle de préparation, et ses étapes checkout/tests/build/deploy ont été ignorées. Les parcours utilisateurs réels n’ont pas encore été exécutés; aucun résultat vert n’est inventé. Aucune migration distante ni réinitialisation n’a été effectuée pendant cette séquence; le run `50558258382` n’a pas déployé cette révision. La version Cloudflare `698cc068` reste en production. Le domaine reste reporté à la dernière étape.
