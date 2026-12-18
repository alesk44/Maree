# Statut de préparation — Marée Jersey

Mise à jour le 18 décembre 2026. Le statut distingue le code fusionné, les tests exécutés, l’état du service et les réglages à fournir par le propriétaire. Tout élément non re-testé est signalé.

## État vérifié

| Bloc | Statut | Preuve et limite |
| --- | --- | --- |
| Code et PR #31/#32 | Fusionné | PR #31 (Google `prompt=select_account`) et PR #32 (workflow de publication gardé + export QR SVG) sont fusionnées dans `main`; dernière fusion `cd74dceb357ccd1cb2a461c30f6f0dfc3e821945`. |
| CI sur la fusion #32 | Validé | Sur `cd74dceb`, Verify, Marée CI, Build verification et Database Contract sont verts. Ce résultat valide la CI, pas le déploiement ni la recette utilisateur. |
| Sélecteur de compte Google | À vérifier en vrai parcours | Le code demande explicitement le sélecteur, mais le test navigateur n’a pas démontré son affichage avec la session Google déjà connectée dans ce navigateur. Déconnexion de l’application effectuée; la recette sur un compte distinct reste à faire. |
| Workflow de production | Bloqué au contrôle de préparation | Exécution #339 sur `cd74dceb` : le premier garde-fou `MAREE_RELEASE_READY=true` ne passe pas. Les contrôles readiness suivants n’ont donc pas été évalués; checkout, installation, tests, build et déploiement sont ignorés. Aucun déploiement n’a eu lieu. Aucune valeur de configuration ni aucun secret n’a été lu. |
| Builds Cloudflare directs | Suspendus | Le 18 décembre, avec l’accord du propriétaire, le réglage Cloudflare `Disable builds` a été activé et vérifié. Le dépôt GitHub `alesk44/Maree` reste lié à `main`; le Worker en ligne n’a pas été modifié par cette action. |
| Variables de build Cloudflare | Aucune configurée | Le panneau Workers Builds indiquait qu’aucune variable de build ni aucun secret n’étaient configurés. Les valeurs de secrets n’ont pas été consultées. La voie de publication prévue est le workflow GitHub contrôlé. |
| État local des outils | Partiellement disponible, tests bloqués | Docker Desktop affiche « Engine running ». L’Edge Runtime du stack local apparaît actif. Vector est revenu à l’état arrêté après la tentative de démarrage et n’est pas opérationnel. Les vérifications de connexion TCP aux ports locaux 55421 (API), 55422 (PostgreSQL), 55423 (Studio) et 55425 (Mailpit) ont toutes échoué depuis Windows. Le Docker CLI renvoie « permission denied » sur son named pipe, `wsl --status` renvoie « Access Denied », et Bun/Supabase CLI ne sont pas dans le PATH. Aucun test local n’a été lancé. |
| Conteneurs et volumes | Inspectés sans nettoyage | Docker Desktop affiche plusieurs groupes Compose existants, notamment `maree-local-supabase-20261201`, `maree-rc-test-20261126`, `maree-release-sandbox-20261125` et `maree-jersey`. Le moteur a automatiquement relancé certains groupes préexistants. Le stack local compte 12 services; Vector reste arrêté après une tentative de démarrage. Les 12 volumes affichés sont « In use ». Aucun conteneur n’a été supprimé ou réinitialisé par l’intervention; aucun volume n’a été supprimé ou réinitialisé. |
| Fonctionnalités dans le code | Présentes, E2E non prouvé | Comptes e-mail/Google, demandes pêcheur, catalogue, réservations/RPC, suivi, QR de traçabilité, brouillons e-mail de facture, Revolut manuel et espace admin MFA sont présents dans le dépôt. Leur fonctionnement bout en bout n’est pas certifié par les tests de code seuls. |
| QR et étiquettes | SVG fusionné, scan à faire | Le téléchargement SVG et son test unitaire sont fusionnés; la CI est verte. L’ouverture, l’impression et le scan réel sur téléphone restent à vérifier; le fichier exporté contient le QR, pas une fiche complète du lot. |
| Factures | Limite produit documentée | Chaque entreprise prépare et envoie sa facture depuis son propre e-mail; Marée ouvre un brouillon `mailto:`. Aucun PDF ni état d’envoi n’est produit par l’application. |
| E-mails Auth/notifications | Bloquant recette externe | La configuration précédente documente l’expéditeur Supabase par défaut, non destiné à la production. Les notifications pêcheur utilisent une Edge Function dépendant d’un fournisseur d’e-mail et de sa configuration. Aucun e-mail externe n’a été reçu en recette dans cet audit. |
| Compte admin | À terminer par le propriétaire | `mareejersey@gmail.com` est l’adresse choisie. Le dernier statut documenté indique que le compte Auth confirmé et son facteur MFA n’existent pas encore; non recontrôlé ce tour. |
| Migrations Supabase | Historique vérifié en lecture seule | Projet `maree-jersey` : `ACTIVE_HEALTHY`, région `eu-west-2`. Les 64 versions distantes correspondent aux 64 migrations de `main`; aucune version locale/distance manquante. Dernière version `20261216170255`. Aucun SQL ou migration distante exécuté ce tour; ce contrôle ne remplace pas la validation de schéma/sauvegarde requise pour la release. |
| Avis sécurité Supabase | Avertissements suivis | Lecture seule du 18 décembre : 1 avertissement sur `get_public_catch_traceability(p_token)` (RPC `SECURITY DEFINER` accessible à `anon`). Le SQL vérifié ne renvoie que des champs du lot/du pêcheur et le journal autorisé après validation du jeton opaque; accès public par QR voulu. L’advisor signale aussi 24 RPC `SECURITY DEFINER` exécutables par `authenticated`, 4 tables RLS sans policy (accès fermé par défaut) et la protection mots de passe compromis désactivée. Le contrôle précédent avait examiné les vérifications d’identité/rôle/propriété/AAL2; une recette locale complète reste à faire. |
| Conditions commerciales/juridiques | À valider | Abonnement choisi : 19,99 £/mois. GST, période et résiliation, entité/contact exploitant, politique de confidentialité/conservation et conditions contractuelles restent à confirmer. |
| Revolut | Utilisé manuellement, non vérifié | Lien externe fourni par le propriétaire déjà présent dans l’application. Le montant est saisi/réglé hors de l’application et la déclaration est rapprochée manuellement; ni destination/montant variable ni paiement d’essai n’ont été vérifiés ici. |
| Domaine personnalisé | Dernière étape | À acheter après les préparatifs et la recette, à la demande du propriétaire. L’adresse `workers.dev` est le point d’accès provisoire. |

## Suite de travail

1. PR #32 et les vérifications CI requises sont terminées. Lever les blocages propriétaires du compte admin, de l’e-mail, des paramètres commerciaux et de la recette avant de relancer la mise en production gardée.
2. Rétablir un environnement local sain et vérifier le projet Docker dédié avant tout démarrage; ne supprimer ni réinitialiser les volumes existants.
3. Exécuter lint, TypeScript, tests unitaires, build et contrats SQL/RLS sur la révision exacte proposée.
4. Configurer/recetter compte admin confirmé + MFA, OAuth, fournisseur d’e-mail, notifications et parcours pêcheur/restaurant.
5. Vérifier en CI le nouvel export QR SVG, puis ouvrir et imprimer le fichier et le scanner sur téléphone.
6. Valider les conditions légales, GST, abonnement et procédure Revolut avec les informations réelles du propriétaire.
7. Marquer chaque contrôle de publication seulement avec une preuve; lancer et vérifier le déploiement gardé après levée des blocages.
8. Acheter et raccorder le domaine personnalisé en dernier, puis vérifier les URLs OAuth et refaire une recette.

